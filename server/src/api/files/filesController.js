import asyncHandler from 'express-async-handler';
import File from '../../jobs/fileModel.js';
import { getSignedUrl, s3 } from '../../services/s3Service.js';
import { fileQueue } from '../../jobs/fileQueue.js';
import ApiError from '../../utils/ApiError.js';
import config from '../../config/index.js';

/**
 * @desc    Upload a file and queue it for processing
 * @route   POST /api/files/upload
 * @access  Private
 */
const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(
      400,
      'No file uploaded. Please include a file in your request.'
    );
  }
  const { originalname, size, key } = req.file;
  const user = req.user;

  const job = await fileQueue.add('process-csv', {
    originalS3Key: key,
    userId: user.id,
    originalName: originalname,
    cleaningRules: JSON.parse(req.body.rules || '{}'),
  });

  const fileRecord = await File.create({
    user: user.id,
    originalName: originalname,
    fileSize: size,
    jobId: job.id,
    status: 'pending',
    originalS3Key: key,
  });

  user.monthlyJobCount += 1;
  user.lastJobDate = new Date();
  await user.save({ validateBeforeSave: false }); // Use save with option to avoid re-validating everything

  res.status(202).json({
    success: true,
    message: 'File successfully uploaded and is now queued for processing.',
    fileId: fileRecord._id,
  });
});

/**
 * @desc    Get all files for the logged-in user
 * @route   GET /api/files
 * @access  Private
 */
const getUserFiles = asyncHandler(async (req, res) => {
  const files = await File.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json(files);
});

/**
 * @desc    Get the status of a specific file
 * @route   GET /api/files/:id
 * @access  Private
 */
const getFileStatus = asyncHandler(async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, user: req.user.id });
  if (!file) {
    throw new ApiError(
      404,
      'File not found or you do not have permission to view it.'
    );
  }
  res.status(200).json(file);
});

/**
 * @desc    Get a secure download URL for a cleaned file
 * @route   GET /api/files/:id/download
 * @access  Private
 */
const getDownloadUrl = asyncHandler(async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, user: req.user.id });
  if (!file) {
    throw new ApiError(404, 'File not found.');
  }
  if (file.status !== 'completed' || !file.cleanedS3Key) {
    throw new ApiError(400, 'File is not yet processed or processing failed.');
  }
  const downloadUrl = await getSignedUrl(file.cleanedS3Key);
  res.status(200).json({ downloadUrl });
});

/**
 * @desc    Get the cleaned data preview for a specific file
 * @route   GET /api/files/:id/preview
 * @access  Private
 */
const getFilePreview = asyncHandler(async (req, res) => {
  const file = await File.findOne({
    _id: req.params.id,
    user: req.user.id,
  }).select('cleanedPreview status');
  if (!file) {
    throw new ApiError(404, 'File not found.');
  }
  if (file.status !== 'completed' || !file.cleanedPreview) {
    throw new ApiError(400, 'Preview is not available for this file.');
  }
  res.status(200).json(JSON.parse(file.cleanedPreview));
});

/**
 * @desc    Delete a user's file record and its S3 objects
 * @route   DELETE /api/files/:id
 * @access  Private
 */
const deleteFile = asyncHandler(async (req, res) => {
  const file = await File.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!file) {
    throw new ApiError(
      404,
      'File not found or you do not have permission to delete it.'
    );
  }

  const keysToDelete = [];
  if (file.originalS3Key) keysToDelete.push({ Key: file.originalS3Key });
  if (file.cleanedS3Key) keysToDelete.push({ Key: file.cleanedS3Key });

  if (keysToDelete.length > 0) {
    s3.deleteObjects({
      Bucket: config.s3.bucketName,
      Delete: { Objects: keysToDelete },
    })
      .promise()
      .then(() =>
        console.log(`Successfully deleted S3 objects for fileId: ${file._id}`)
      )
      .catch((err) =>
        console.error(`Error deleting S3 objects for fileId: ${file._id}`, err)
      );
  }
  res.status(200).json({
    success: true,
    message: 'File deleted successfully.',
    id: req.params.id,
  });
});

export {
  uploadFile,
  getUserFiles,
  getFileStatus,
  getDownloadUrl,
  getFilePreview,
  deleteFile,
};
