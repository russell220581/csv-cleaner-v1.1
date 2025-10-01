import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '@/app/apiClient';
import toast from 'react-hot-toast';

const initialState = {
  files: [],
  isLoading: true,
  isUploading: false,
  error: null,
};

// --- Async Thunks ---
export const getFiles = createAsyncThunk(
  'dashboard/getFiles',
  async (_, thunkAPI) => {
    try {
      const response = await apiClient.get('/files');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const uploadFile = createAsyncThunk(
  'dashboard/uploadFile',
  async (formData, thunkAPI) => {
    try {
      const response = await apiClient.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success(response.data.message);
      // We get the new file list via WebSocket, so we just return a success state here.
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// --- DOWNLOAD URL THUNK ---
export const getDownloadUrl = createAsyncThunk(
  'dashboard/getDownloadUrl',
  async (fileId, thunkAPI) => {
    try {
      const response = await apiClient.get(`/files/${fileId}/download`);
      return response.data.downloadUrl; // We only need the URL from the response
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(`Download failed: ${message}`);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// --- PREVIEW DATA THUNK ---
export const getPreviewData = createAsyncThunk(
  'dashboard/getPreviewData',
  async (fileId, thunkAPI) => {
    try {
      const response = await apiClient.get(`/files/${fileId}/preview`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(`Could not load preview: ${message}`);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// ----- DELETE FILE THUNK -----
export const deleteFile = createAsyncThunk(
  'dashboard/deleteFile',
  async (fileId, thunkAPI) => {
    try {
      const response = await apiClient.delete(`/files/${fileId}`);
      toast.success(response.data.message);
      return response.data.id; // Return the ID of the deleted file
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      toast.error(`Delete failed: ${message}`);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// --- The Slice ---
export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    // Reducer to add a file optimistically or via WebSocket
    addOrUpdateFile: (state, action) => {
      const file = action.payload;
      const index = state.files.findIndex((f) => f._id === file._id);
      if (index !== -1) {
        state.files[index] = file; // Update existing file
      } else {
        state.files.unshift(file); // Add new file to the top
      }
    },
    // Reducer to delete completed file
    removeFileById: (state, action) => {
      const fileId = action.payload;
      state.files = state.files.filter((file) => file._id !== fileId);
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Files
      .addCase(getFiles.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getFiles.fulfilled, (state, action) => {
        state.isLoading = false;
        state.files = action.payload;
      })
      .addCase(getFiles.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Upload File
      .addCase(uploadFile.pending, (state) => {
        state.isUploading = true;
      })
      .addCase(uploadFile.fulfilled, (state) => {
        state.isUploading = false;
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.isUploading = false;
        state.error = action.payload;
      })
      .addCase(deleteFile.fulfilled, (state, action) => {
        // We can also remove the file here after the API call succeeds
        state.files = state.files.filter((file) => file._id !== action.payload);
      });
  },
});

export const { addOrUpdateFile, removeFileById } = dashboardSlice.actions;
export default dashboardSlice.reducer;
