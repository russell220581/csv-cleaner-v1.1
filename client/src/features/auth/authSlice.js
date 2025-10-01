import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '@/app/apiClient';
import toast from 'react-hot-toast';

const initialState = {
  user: null,
  isLoading: true, // Start with loading true to check for existing session
  error: null,
};

// --- Async Thunks ---

export const register = createAsyncThunk(
  'auth/register',
  async (userData, thunkAPI) => {
    try {
      const response = await apiClient.post('/users/register', userData);
      toast.success(response.data.message);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (userData, thunkAPI) => {
    try {
      const response = await apiClient.post('/auth/login', userData);
      toast.success('Logged in successfully!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await apiClient.post('/auth/logout');
  toast.success('Logged out.');
});

// Thunk to check for an existing session on app load
export const checkAuthStatus = createAsyncThunk(
  'auth/checkStatus',
  async (_, thunkAPI) => {
    try {
      const response = await apiClient.get('/auth/me');
      return response.data;
    } catch (error) {
      // This will fail if there's no valid token, which is expected for logged-out users
      return thunkAPI.rejectWithValue('No active session');
    }
  }
);

// Verify Email thunks

export const verifyEmail = createAsyncThunk(
  'auth/verifyEmail',
  // Add navigate as an argument
  async ({ token, navigate }, thunkAPI) => {
    try {
      const response = await apiClient.get(`/auth/verify-email/${token}`);
      toast.success('Email verified successfully! Redirecting...');

      // Navigate *after* the API call is complete and the browser
      // has received the Set-Cookie header.
      setTimeout(() => navigate('/dashboard'), 1500); // A small delay ensures the cookie is set and gives user time to read toast

      return response.data; // This contains the user object
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async ({ token, password }, thunkAPI) => {
    try {
      const response = await apiClient.put(`/auth/reset-password/${token}`, {
        password,
      });
      toast.success(response.data.message);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// --- The Slice ---

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    reset: (state) => {
      state.error = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(register.fulfilled, (state) => {
        state.isLoading = false;
        // User is not logged in after registration, they must verify email
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.user = null;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      })
      // Check Auth Status
      .addCase(checkAuthStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(checkAuthStatus.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
      })
      // verify email
      .addCase(verifyEmail.pending, (state) => {
        state.isLoading = true;
        state.error = null; // Clear previous errors
      })
      .addCase(verifyEmail.fulfilled, (state, action) => {
        state.isLoading = false;
        // --- THIS IS THE FIX ---
        // The action.payload now contains the full user object from the backend
        state.user = action.payload;
        state.error = null;
      })
      .addCase(verifyEmail.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.user = null;
      })
      // Reset Password
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { reset } = authSlice.actions;
export default authSlice.reducer;
