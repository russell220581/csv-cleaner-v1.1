import axios from 'axios';
import { store } from './store'; // Import the store
import { logout } from '../features/auth/authSlice'; // Import the logout action

const apiClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// --- Axios Response Interceptor ---
// This function will run for EVERY response that comes from the API.
apiClient.interceptors.response.use(
  (response) => {
    // If the response is successful, just return it.
    return response;
  },
  (error) => {
    // Check if the error is a 401 Unauthorized error
    if (error.response && error.response.status === 401) {
      // This means the user's token is invalid or expired.
      // We should log them out from the frontend to sync the state.
      console.log('Unauthorized request. Logging out user.');
      store.dispatch(logout());
    }
    // Return the error so that the original thunk can still handle it
    return Promise.reject(error);
  }
);

export default apiClient;
