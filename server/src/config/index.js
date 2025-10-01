import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config();

// Basic validation to ensure critical variables are set
const requiredEnv = [
  'MONGO_URI',
  'JWT_SECRET',
  'REDIS_HOST',
  'S3_ACCESS_KEY_ID',
  'S3_SECRET_ACCESS_KEY',
  'S3_BUCKET_NAME',
];
requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    console.error(
      `[FATAL ERROR] Missing required environment variable: ${key}`
    );
    process.exit(1);
  }
});

const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,

  mongo: {
    uri: process.env.MONGO_URI,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  },

  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT || 6379,
  },

  s3: {
    endpoint: process.env.S3_ENDPOINT,
    port: parseInt(process.env.S3_PORT, 10) || 9000,
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    bucketName: process.env.S3_BUCKET_NAME,
    useSsl: process.env.S3_USE_SSL === 'true',
  },

  email: {
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    username: process.env.EMAIL_USERNAME,
    password: process.env.EMAIL_PASSWORD,
    from: process.env.EMAIL_FROM,
  },

  stripe: {
    apiKey: process.env.STRIPE_API_KEY,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
  },

  cors: {
    clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  },
};

export default config;
