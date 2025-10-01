import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import config from '../config/index.js';
import User from '../api/users/userModel.js';

let io = null;

export const initializeSocketIO = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: config.cors.clientUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // --- Socket.IO Authentication Middleware ---
  // This is the equivalent of our 'protect' middleware for WebSockets.
  // It runs for every new connecting client.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.headers.cookie
        ?.split('; ')
        .find((row) => row.startsWith('token='))
        ?.split('=')[1];

      if (!token) {
        return next(new Error('Authentication error: No token provided.'));
      }

      const decoded = await promisify(jwt.verify)(token, config.jwt.secret);
      const currentUser = await User.findById(decoded.id);

      if (!currentUser || !currentUser.isVerified) {
        return next(new Error('Authentication error: Invalid user.'));
      }

      // Attach user to the socket object for use in connection events
      socket.user = currentUser;
      next();
    } catch (err) {
      next(new Error('Authentication error: Token is invalid.'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id} - UserID: ${socket.user.id}`);

    // --- Join a User-Specific Room ---
    // This is the key to sending targeted messages. Each user joins a room
    // named after their own MongoDB user ID.
    socket.join(socket.user.id.toString());

    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.id}`);
    });
  });

  return io;
};

/**
 * A getter function to safely access the initialized IO instance
 * from other parts of the application (like the worker).
 */
export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized!');
  }
  return io;
};
