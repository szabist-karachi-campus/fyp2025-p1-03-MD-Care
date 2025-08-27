// redux/slices/appointmentSlice.js
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import CONFIG from '../config/Config';

const { BASE_URL } = CONFIG;

const getToken = async (rejectWithValue) => {
  try {
    const token = await AsyncStorage.getItem('authToken');
    if (!token) throw new Error('User not authenticated');
    return token;
  } catch (err) {
    return rejectWithValue(err.message || 'Failed to get token');
  }
};
// appointmentsSlice.js
export const fetchUserAppointments = createAsyncThunk(
  'appointments/fetchUserAppointments',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const state = getState();

      // Extract user ID properly
      const rawUserId = state.auth.user?.id;
      const userId = typeof rawUserId === 'object' ? rawUserId.$oid : rawUserId;

      const response = await axios.get(
        `${CONFIG.BASE_URL}/appointment/get-appointments?userId=${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to fetch appointments');
    }
  }
);


const appointmentSlice = createSlice({
  name: 'appointments',
  initialState: {
    appointments: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchUserAppointments.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserAppointments.fulfilled, (state, action) => {
        state.loading = false;
        state.appointments = action.payload;
      })
      .addCase(fetchUserAppointments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export default appointmentSlice.reducer;
