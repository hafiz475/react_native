const express = require('express');
const cors = require('cors');
const authRoutes = require('./src/routes/authRoutes');
const alarmRoutes = require('./src/routes/alarmRoutes');
const sessionRoutes = require('./src/routes/sessionRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/alarms', alarmRoutes);
app.use('/api/sessions', sessionRoutes);

// Health Check
app.get('/', (req, res) => {
  res.json({ message: 'Smart Wake Alarm API is running...' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

module.exports = app;
