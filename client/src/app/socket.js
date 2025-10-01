import { io } from 'socket.io-client';

// The URL of our backend server. In development, this will connect to the
// Vite proxy. In production, this should be the URL of our deployed backend.
const URL =
  process.env.NODE_ENV === 'production' ? undefined : 'http://localhost:5000';

/**
 * A centralized Socket.IO client instance.
 */
export const socket = io(URL, {
  // 'autoConnect: false' is a good practice. We will manually connect
  // when the user logs in and is on the dashboard.
  autoConnect: false,

  // This is important for cookie-based authentication. It ensures
  // that the cookie is sent with the initial socket connection handshake.
  withCredentials: true,
});
