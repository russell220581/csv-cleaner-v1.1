import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import dashboardReducer from '../features/dashboard/dashboardSlice'; // Import

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer, // Add the reducer
  },
});
