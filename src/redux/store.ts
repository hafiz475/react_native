import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import alarmReducer from './alarmSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    alarms: alarmReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
