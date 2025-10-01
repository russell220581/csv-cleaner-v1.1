import AWS from 'aws-sdk';
import multer from 'multer';
import multerS3 from 'multer-s3';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/index.js';
import ApiError from '../utils/ApiError.js';

// --- Configure the AWS SDK ---
// This single configuration will be used for all S3 operations.
// The 'export' keyword is the fix for the error.
export const s3 = new AWS.S3({
  endpoint: config.s3.endpoint,
  accessKeyId: config.s3.accessKeyId,
  secretAccessKey: config.s3.secretAccessKey,
  s3ForcePathStyle: true, // Required for MinIO
  signatureVersion: 'v4',
  sslEnabled: config.s3.useSsl,
});

/**
 * Checks if the S3 bucket exists and creates it if it doesn't.
 * This is crucial for the first run, especially in development.
 */
export const ensureBucketExists = async () => {
  const bucketName = config.s3.bucketName;
  try {
    await s3.headBucket({ Bucket: bucketName }).promise();
    console.log(`S3 Bucket "${bucketName}" already exists.`);
  } catch (err) {
    if (err.statusCode === 404) {
      console.log(`S3 Bucket "${bucketName}" not found. Creating...`);
      await s3.createBucket({ Bucket: bucketName }).promise();
      console.log(`S3 Bucket "${bucketName}" created successfully.`);
    } else {
      console.error('Error checking S3 bucket:', err);
      process.exit(1); // Exit if we can't ensure the bucket exists
    }
  }
};

/**
 * --- Multer-S3 Storage Engine ---
 * This is the core of our file upload mechanism. It tells Multer to stream
 * files directly to S3 instead of to the server's memory or disk.
 */
export const uploadToS3 = multer({
  storage: multerS3({
    s3: s3,
    bucket: config.s3.bucketName,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      const userId = req.user.id;
      const uniqueId = uuidv4();
      const extension = path.extname(file.originalname);
      const filename = `${userId}/uploads/${uniqueId}${extension}`;
      cb(null, filename);
    },
  }),
  fileFilter: function (req, file, cb) {
    // Basic validation for CSV files
    if (
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel'
    ) {
      cb(null, true);
    } else {
      cb(
        new ApiError(400, 'Invalid file type. Only CSV files are allowed.'),
        false
      );
    }
  },
  // Note: File size limits are now handled by the `usageMiddleware`
});

/**
 * Generates a secure, temporary, pre-signed URL to download a file from S3.
 * @param {string} key - The S3 object key (the full path to the file in the bucket).
 * @returns {Promise<string>} A promise that resolves to the pre-signed URL.
 */
export const getSignedUrl = (key) => {
  return new Promise((resolve, reject) => {
    s3.getSignedUrl(
      'getObject',
      {
        Bucket: config.s3.bucketName,
        Key: key,
        Expires: 60 * 5, // URL is valid for 5 minutes
      },
      (err, url) => {
        if (err) {
          reject(new ApiError(500, 'Could not generate download link.'));
        }
        resolve(url);
      }
    );
  });
};

/**
 * Deletes an object from S3.
 * @param {string} key - The S3 object key.
 * @returns {Promise<void>}
 */
export const deleteObject = (key) => {
  return s3
    .deleteObject({
      Bucket: config.s3.bucketName,
      Key: key,
    })
    .promise();
};
