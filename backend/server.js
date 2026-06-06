require('dotenv').config();
const http = require('http');
const socketio = require('socket.io');
const app = require('./app');
const connectDB = require('./src/utils/db');
const socketHandler = require('./src/sockets/socketHandler');
const { initAlarmScheduler } = require('./src/jobs/alarmScheduler');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
const io = socketio(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Setup Socket handlers
socketHandler(io);

// Start Alarm Cron Scheduler
initAlarmScheduler(io);

// Start listening
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
