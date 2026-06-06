import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';

export interface Alarm {
  _id: string;
  userId: string;
  time: string;
  days: string[];
  active: boolean;
  sound: string;
  movementThreshold: number;
}

export interface WakeStats {
  totalSessions: number;
  averageWakeDuration: number;
  fastestWake: number;
  weeklyWakeTimes: number[];
}

interface AlarmState {
  alarms: Alarm[];
  ringingAlarm: Alarm | null;
  stats: WakeStats;
  loading: boolean;
  error: string | null;
}

const initialState: AlarmState = {
  alarms: [],
  ringingAlarm: null,
  stats: {
    totalSessions: 0,
    averageWakeDuration: 0,
    fastestWake: 0,
    weeklyWakeTimes: [0, 0, 0, 0, 0, 0, 0],
  },
  loading: false,
  error: null,
};

// Async Thunks
export const fetchAlarms = createAsyncThunk(
  'alarms/fetchAll',
  async (_, thunkAPI) => {
    try {
      const response = await api.get('/alarms');
      return response.data.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const createAlarmThunk = createAsyncThunk(
  'alarms/create',
  async (alarmData: Partial<Alarm>, thunkAPI) => {
    try {
      const response = await api.post('/alarms', alarmData);
      return response.data.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updateAlarmThunk = createAsyncThunk(
  'alarms/update',
  async ({ id, alarmData }: { id: string; alarmData: Partial<Alarm> }, thunkAPI) => {
    try {
      const response = await api.put(`/alarms/${id}`, alarmData);
      return response.data.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const deleteAlarmThunk = createAsyncThunk(
  'alarms/delete',
  async (id: string, thunkAPI) => {
    try {
      await api.delete(`/alarms/${id}`);
      return id;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchStats = createAsyncThunk(
  'alarms/fetchStats',
  async (_, thunkAPI) => {
    try {
      const response = await api.get('/sessions/stats');
      return response.data.stats;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const saveSessionThunk = createAsyncThunk(
  'alarms/saveSession',
  async (sessionData: { alarmId: string; triggeredAt: string; stoppedAt: string; movementScore: number }, thunkAPI) => {
    try {
      const response = await api.post('/sessions', sessionData);
      thunkAPI.dispatch(fetchStats());
      return response.data.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const alarmSlice = createSlice({
  name: 'alarms',
  initialState,
  reducers: {
    setRingingAlarm: (state, action: PayloadAction<Alarm | null>) => {
      state.ringingAlarm = action.payload;
    },
    clearRingingAlarm: (state) => {
      state.ringingAlarm = null;
    },
    clearAlarmError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Alarms
      .addCase(fetchAlarms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAlarms.fulfilled, (state, action: PayloadAction<Alarm[]>) => {
        state.loading = false;
        state.alarms = action.payload;
      })
      .addCase(fetchAlarms.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Alarm
      .addCase(createAlarmThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAlarmThunk.fulfilled, (state, action: PayloadAction<Alarm>) => {
        state.loading = false;
        state.alarms.push(action.payload);
        state.alarms.sort((a, b) => a.time.localeCompare(b.time));
      })
      .addCase(createAlarmThunk.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Alarm
      .addCase(updateAlarmThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAlarmThunk.fulfilled, (state, action: PayloadAction<Alarm>) => {
        state.loading = false;
        const index = state.alarms.findIndex((a) => a._id === action.payload._id);
        if (index !== -1) {
          state.alarms[index] = action.payload;
        }
        state.alarms.sort((a, b) => a.time.localeCompare(b.time));
      })
      .addCase(updateAlarmThunk.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Alarm
      .addCase(deleteAlarmThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.alarms = state.alarms.filter((a) => a._id !== action.payload);
      })
      // Fetch Stats
      .addCase(fetchStats.fulfilled, (state, action: PayloadAction<WakeStats>) => {
        state.stats = action.payload;
      });
  },
});

export const { setRingingAlarm, clearRingingAlarm, clearAlarmError } = alarmSlice.actions;
export default alarmSlice.reducer;
