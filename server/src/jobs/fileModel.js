import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    jobId: {
      type: String, // From BullMQ
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    // --- S3 Storage Keys ---
    originalS3Key: {
      type: String,
      required: true,
    },
    cleanedS3Key: {
      type: String,
    },
    // --- Job Metadata ---
    errorMessage: {
      type: String,
    },
    processedAt: {
      type: Date,
    },
    cleanedPreview: {
      type: String, // Will store a JSON string of the first 50 rows
    },
  },
  {
    timestamps: true,
  }
);

const File = mongoose.model('File', fileSchema);

export default File;
