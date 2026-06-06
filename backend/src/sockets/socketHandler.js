module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket Connected: ${socket.id}`);

    // Join room based on User ID
    socket.on('join_user_room', (userId) => {
      if (userId) {
        socket.join(userId);
        console.log(`Socket ${socket.id} joined room: ${userId}`);
      }
    });

    // Notify alarm change to all user's connected devices
    socket.on('alarm_change', (data) => {
      const { userId } = data;
      if (userId) {
        socket.to(userId).emit('alarms_updated');
        console.log(`Notified alarms_updated to room: ${userId}`);
      }
    });

    // Notify session completion / stats sync
    socket.on('session_completed', (data) => {
      const { userId } = data;
      if (userId) {
        socket.to(userId).emit('stats_updated');
        console.log(`Notified stats_updated to room: ${userId}`);
      }
    });

    // Handle alarm ringing start
    socket.on('alarm_ringing_start', (data) => {
      const { userId, alarmId } = data;
      if (userId) {
        socket.to(userId).emit('remote_alarm_ringing', { alarmId });
        console.log(`Remote ringing triggered for room: ${userId}, alarm: ${alarmId}`);
      }
    });

    // Handle alarm ringing stop
    socket.on('alarm_ringing_stop', (data) => {
      const { userId, alarmId } = data;
      if (userId) {
        socket.to(userId).emit('remote_alarm_stopped', { alarmId });
        console.log(`Remote stop triggered for room: ${userId}, alarm: ${alarmId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket Disconnected: ${socket.id}`);
    });
  });
};
