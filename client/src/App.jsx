import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Outlet } from 'react-router-dom';
import { checkAuthStatus } from './features/auth/authSlice';
import { useAuth } from './features/auth/useAuth';
import { socket } from './app/socket';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    // Check for an existing session when the app loads
    dispatch(checkAuthStatus());
  }, [dispatch]);

  useEffect(() => {
    // Connect or disconnect the socket based on authentication status
    if (isAuthenticated) {
      socket.connect();
    } else {
      socket.disconnect();
    }

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated]);

  return <Outlet />; // Renders the children routes defined in router.jsx
}

export default App;
