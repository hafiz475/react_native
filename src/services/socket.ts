import io, { Socket } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5050';
let socket: Socket | null = null;

export const connectSocket = (userId: string, onTriggerAlarm: (data: any) => void, onRefreshAlarms: () => void, onRefreshStats: () => void) => {
  if (socket) {
    socket.disconnect();
  }

  const s = io(SOCKET_URL, {
    transports: ['websocket'],
    autoConnect: true,
  });
  socket = s;

  s.on('connect', () => {
    console.log('Socket client connected:', s.id);
    s.emit('join_user_room', userId);
  });

  s.on('trigger_alarm_ringing', (data: any) => {
    console.log('Alarm trigger received via socket:', data);
    onTriggerAlarm(data);
  });

  s.on('alarms_updated', () => {
    console.log('Alarms updated remotely');
    onRefreshAlarms();
  });

  s.on('stats_updated', () => {
    console.log('Stats updated remotely');
    onRefreshStats();
  });

  s.on('disconnect', () => {
    console.log('Socket client disconnected');
  });

  return s;
};

export const emitAlarmChange = (userId: string) => {
  if (socket) {
    socket.emit('alarm_change', { userId });
  }
};

export const emitSessionCompleted = (userId: string) => {
  if (socket) {
    socket.emit('session_completed', { userId });
  }
};

export const emitRingingStart = (userId: string, alarmId: string) => {
  if (socket) {
    socket.emit('alarm_ringing_start', { userId, alarmId });
  }
};

export const emitRingingStop = (userId: string, alarmId: string) => {
  if (socket) {
    socket.emit('alarm_ringing_stop', { userId, alarmId });
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
export default socket;
