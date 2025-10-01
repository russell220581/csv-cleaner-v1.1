import { Worker } from 'bullmq';
import Papa from 'papaparse';
import { redisConnection } from './fileQueue.js';
import File from './fileModel.js';
import { s3 } from '../services/s3Service.js';
import config from '../config/index.js';
import { getIO } from '../app/socket.js';

/**
 * The core processing function that will be executed for each job.
 * @param {object} job - The job object from BullMQ.
 */
const processFileJob = async (job) => {
  const { originalS3Key, userId, cleaningRules } = job.data;
  const fileRecord = await File.findOne({ originalS3Key });
  if (!fileRecord) {
    throw new Error(`File record not found for S3 key: ${originalS3Key}`);
  }

  // --- 1. Update status to 'processing' and notify user ---
  fileRecord.status = 'processing';
  await fileRecord.save();
  getIO().to(userId).emit('file:update', fileRecord);

  // --- 2. Download and Parse CSV ---
  const s3Object = await s3
    .getObject({ Bucket: config.s3.bucketName, Key: originalS3Key })
    .promise();
  const rawCsvData = s3Object.Body.toString('utf-8');
  let { data: jsonData } = Papa.parse(rawCsvData, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false, // Turn off dynamic typing to handle conversions manually
  });

  // --- 3. Apply the 5 Cleaning Operations Sequentially ---
  // The order of these operations is chosen for logical efficiency.

  // Operation 1: Data Cleaning (Handle missing, then duplicates)
  if (cleaningRules.dataCleaning) {
    console.log(`[Job ${job.id}] Applying data cleaning...`);
    const { handleMissing, removeDuplicates } = cleaningRules.dataCleaning;
    if (
      handleMissing &&
      handleMissing.method === 'removeRow' &&
      handleMissing.columns?.length
    ) {
      jsonData = jsonData.filter((row) =>
        handleMissing.columns.every((col) => row[col] && row[col].trim() !== '')
      );
    }
    if (
      handleMissing &&
      handleMissing.method === 'fill' &&
      handleMissing.columns?.length
    ) {
      jsonData = jsonData.map((row) => {
        handleMissing.columns.forEach((col) => {
          if (!row[col] || row[col].trim() === '') {
            row[col] = handleMissing.fillValue || '';
          }
        });
        return row;
      });
    }
    if (
      removeDuplicates &&
      removeDuplicates.enabled &&
      removeDuplicates.columns?.length
    ) {
      const seen = new Set();
      jsonData = jsonData.filter((row) => {
        const signature = removeDuplicates.columns
          .map((col) => row[col])
          .join('||');
        if (seen.has(signature)) {
          return false;
        } else {
          seen.add(signature);
          return true;
        }
      });
    }
  }

  // Operation 2: Text Processing (Trim, Case Change)
  if (cleaningRules.textProcessing) {
    console.log(`[Job ${job.id}] Applying text processing...`);
    const { trimWhitespace, changeCase } = cleaningRules.textProcessing;
    jsonData = jsonData.map((row) => {
      if (trimWhitespace?.length) {
        trimWhitespace.forEach((col) => {
          if (row[col] && typeof row[col] === 'string')
            row[col] = row[col].trim();
        });
      }
      if (
        changeCase &&
        changeCase.column &&
        row[changeCase.column] &&
        typeof row[changeCase.column] === 'string'
      ) {
        if (changeCase.case === 'uppercase')
          row[changeCase.column] = row[changeCase.column].toUpperCase();
        if (changeCase.case === 'lowercase')
          row[changeCase.column] = row[changeCase.column].toLowerCase();
      }
      return row;
    });
  }

  // Operation 3: Data Type Conversion
  if (cleaningRules.dataTypeConversions?.length) {
    console.log(`[Job ${job.id}] Applying data type conversions...`);
    jsonData = jsonData.map((row) => {
      cleaningRules.dataTypeConversions.forEach(({ column, type }) => {
        if (row[column]) {
          if (type === 'number' && !isNaN(Number(row[column]))) {
            row[column] = Number(row[column]);
          } else if (type === 'date') {
            const date = new Date(row[column]);
            if (!isNaN(date.getTime())) row[column] = date.toISOString();
          }
        }
      });
      return row;
    });
  }

  // Operation 4: Filtering
  if (cleaningRules.filters?.length) {
    console.log(`[Job ${job.id}] Applying filters...`);
    jsonData = jsonData.filter((row) => {
      return cleaningRules.filters.every(({ column, operator, value }) => {
        if (!row.hasOwnProperty(column)) return false;
        const rowValue = row[column];
        switch (operator) {
          case 'eq':
            return rowValue == value;
          case 'neq':
            return rowValue != value;
          case 'gt':
            return rowValue > value;
          case 'lt':
            return rowValue < value;
          case 'gte':
            return rowValue >= value;
          case 'lte':
            return rowValue <= value;
          case 'contains':
            return String(rowValue).includes(String(value));
          case 'notContains':
            return !String(rowValue).includes(String(value));
          default:
            return true;
        }
      });
    });
  }

  // Operation 5: Column Operations (Remove, Rename, Reorder)
  if (cleaningRules.columnOps) {
    console.log(`[Job ${job.id}] Applying column operations...`);
    const { remove, rename, reorder } = cleaningRules.columnOps;
    jsonData = jsonData.map((row) => {
      let newRow = { ...row };
      if (remove?.length) {
        remove.forEach((col) => delete newRow[col]);
      }
      if (rename) {
        Object.keys(rename).forEach((oldName) => {
          if (newRow.hasOwnProperty(oldName)) {
            newRow[rename[oldName]] = newRow[oldName];
            delete newRow[oldName];
          }
        });
      }
      if (reorder?.length) {
        const orderedRow = {};
        reorder.forEach((col) => {
          if (newRow.hasOwnProperty(col)) orderedRow[col] = newRow[col];
        });
        return orderedRow;
      }
      return newRow;
    });
  }

  // --- 4. Generate Preview and Final CSV ---
  const cleanedPreviewJSON = JSON.stringify(jsonData.slice(0, 50));
  const cleanedCsvData = Papa.unparse(jsonData);

  // --- 5. Upload cleaned file to S3 ---
  const cleanedS3Key = originalS3Key.replace('/uploads/', '/cleaned/');
  await s3
    .putObject({
      Bucket: config.s3.bucketName,
      Key: cleanedS3Key,
      Body: cleanedCsvData,
      ContentType: 'text/csv',
    })
    .promise();

  // --- 6. Update database record and notify user ---
  fileRecord.status = 'completed';
  fileRecord.cleanedS3Key = cleanedS3Key;
  fileRecord.processedAt = new Date();
  fileRecord.cleanedPreview = cleanedPreviewJSON;
  await fileRecord.save();
  getIO().to(userId).emit('file:update', fileRecord);

  return { status: 'completed', cleanedS3Key };
};

// --- Worker Initialization and Event Listeners (No changes needed below) ---
const worker = new Worker('file-processing', processFileJob, {
  connection: redisConnection,
  concurrency: 5,
  removeOnComplete: { count: 1000 },
  removeOnFail: { count: 5000 },
});

worker.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed successfully. Result:`, result);
});

worker.on('failed', async (job, err) => {
  console.error(`Job ${job.id} failed with error: ${err.message}`);
  const fileRecord = await File.findOne({ jobId: job.id });
  if (fileRecord) {
    fileRecord.status = 'failed';
    fileRecord.errorMessage = err.message;
    await fileRecord.save();
    getIO().to(fileRecord.user.toString()).emit('file:update', fileRecord);
  }
});

console.log('File processing worker started...');

export default worker;
