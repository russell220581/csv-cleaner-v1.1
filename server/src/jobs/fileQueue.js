import { Queue } from 'bullmq';
import config from '../config/index.js';

// Create a reusable Redis connection object
const redisConnection = {
  host: config.redis.host,
  port: config.redis.port,
};

/**
 * The main queue for processing file cleaning jobs.
 * We configure default job options here, like the number of times to retry a failed job.
 */
const fileQueue = new Queue('file-processing', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3, // Retry a job up to 3 times if it fails
    backoff: {
      type: 'exponential',
      delay: 1000, // Start with a 1-second delay, then increase exponentially
    },
  },
});

// Event listener for queue-level errors (e.g., Redis connection issues)
fileQueue.on('error', (err) => {
  console.error('BullMQ Queue Error:', err);
});

export { fileQueue, redisConnection };
