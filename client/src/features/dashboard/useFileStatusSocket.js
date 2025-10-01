import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { socket } from '@/app/socket';
import { addOrUpdateFile } from './dashboardSlice';
import toast from 'react-hot-toast';

export const useFileStatusSocket = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    // Manually connect the socket when the hook is used (e.g., on Dashboard mount)
    socket.connect();

    // Listener for when a file's status is updated
    const onFileUpdate = (file) => {
      console.log('Received file update:', file);
      dispatch(addOrUpdateFile(file));

      if (file.status === 'completed') {
        toast.success(`"${file.originalName}" has been processed!`);
      } else if (file.status === 'failed') {
        toast.error(`Processing failed for "${file.originalName}".`);
      }
    };

    // Listener for connection errors
    const onConnectError = (err) => {
      console.error('Socket connection error:', err.message);
      toast.error('Real-time connection failed. Please refresh.');
    };

    socket.on('file:update', onFileUpdate);
    socket.on('connect_error', onConnectError);

    // Cleanup function: This is crucial to prevent memory leaks.
    // It runs when the component that uses this hook unmounts.
    return () => {
      socket.off('file:update', onFileUpdate);
      socket.off('connect_error', onConnectError);
      socket.disconnect();
    };
  }, [dispatch]);
};
