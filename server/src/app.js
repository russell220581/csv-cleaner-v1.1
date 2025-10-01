import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import http from 'http'; // <-- IMPORT NODE'S HTTP MODULE
import { initializeSocketIO } from './app/socket.js'; // <-- IMPORT SOCKET INITIALIZER

import config from './config/index.js';
import connectDB from './config/db.js';
import { ensureBucketExists } from './services/s3Service.js';

// Import job worker to start listening for jobs
import './jobs/fileWorker.js';

// Import routes
import authRoutes from './api/auth/authRoutes.js';
import usersRoutes from './api/users/usersRoutes.js';
import filesRoutes from './api/files/filesRoutes.js';
import paymentsRoutes from './api/payments/paymentsRoutes.js';

// Import error middleware
import errorMiddleware from './middleware/errorMiddleware.js';

// --- INITIALIZATION ---
dotenv.config();
const app = express();
const server = http.createServer(app); // <-- CREATE HTTP SERVER
initializeSocketIO(server); // <-- INITIALIZE SOCKET.IO

const startServer = async () => {
  await connectDB();
  await ensureBucketExists();

  // --- MIDDLEWARE ---
  app.use(helmet());
  app.use(cors({ origin: config.cors.clientUrl, credentials: true }));
  if (config.env === 'development') {
    app.use(morgan('dev'));
  }
  app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // --- API ROUTES ---
  app.use('/api/auth', authRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/files', filesRoutes);
  app.use('/api/payments', paymentsRoutes);
  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
  });

  // --- ERROR HANDLING ---
  app.use(errorMiddleware);

  // --- START SERVER ---
  server.listen(config.port, () => {
    // <-- USE server.listen INSTEAD OF app.listen
    console.log(
      `Server is running in ${config.env} mode on port ${config.port}`
    );
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
