import express from 'express';
import {
  uploadFile,
  getUserFiles,
  getFileStatus,
  getDownloadUrl,
  getFilePreview,
  deleteFile,
} from './filesController.js';
import protect from '../../middleware/authMiddleware.js';
import usageMiddleware from '../../middleware/usageMiddleware.js';
import { uploadToS3 } from '../../services/s3Service.js';

const router = express.Router();

// All file routes are protected
router.use(protect);

// Route for getting a list of all user's files
router.get('/', getUserFiles);

// Route for uploading a new file
// The middleware chain is executed in order:
// 1. protect: Ensures the user is logged in.
// 2. uploadToS3.single('file'): Multer-S3 streams the file to S3. req.file becomes available.
// 3. usageMiddleware: Checks file size and job count against the user's plan.
// 4. uploadFile: The final controller logic is executed.
router.post('/upload', uploadToS3.single('file'), usageMiddleware, uploadFile);

// Routes for a specific file
router.get('/:id', getFileStatus);
router.get('/:id/download', getDownloadUrl);
router.get('/:id/preview', getFilePreview);
router.delete('/:id', deleteFile);

export default router;
