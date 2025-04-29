import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api"; // You must have a pre-configured axios instance here

// 1. Create asyncThunk to fetch interviews
export const fetchUserInterviews = createAsyncThunk(
  "interviews/fetchUserInterviews",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/interview/user/${userId}`);

      console.log(response.data); // Log the response data for debugging

      return response.data; // assuming response.data = list of interviews
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  interviews: [],
  loading: false,
  error: null,
};

export const interviewSlice = createSlice({
  name: "interviews",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserInterviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserInterviews.fulfilled, (state, action) => {
        state.interviews = action.payload;
        state.loading = false;
      })
      .addCase(fetchUserInterviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default interviewSlice.reducer;
