const cron = require('node-cron');
const Alarm = require('../models/Alarm');
const User = require('../models/User');

const initAlarmScheduler = (io) => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      // Format current day & time: "Mon", "Tue" etc. & "HH:MM"
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const currentDay = daysOfWeek[now.getDay()];
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${hours}:${minutes}`;

      console.log(`[Cron] Checking alarms at ${currentTime} on ${currentDay}...`);

      // Find active alarms matching current time
      const alarms = await Alarm.find({
        time: currentTime,
        active: true
      }).populate('userId');

      alarms.forEach(alarm => {
        // If days array is empty, it means alarm runs every day, or check if day is in active days list
        if (alarm.days.length === 0 || alarm.days.includes(currentDay)) {
          console.log(`[Cron] Triggering Alarm ${alarm._id} for User ${alarm.userId.name}`);
          
          // Emit socket event to the user's room to trigger alarm ringing in real-time
          io.to(alarm.userId._id.toString()).emit('trigger_alarm_ringing', {
            alarmId: alarm._id,
            time: alarm.time,
            sound: alarm.sound,
            movementThreshold: alarm.movementThreshold
          });
        }
      });
    } catch (error) {
      console.error(`[Cron] Error checking alarms: ${error.message}`);
    }
  });
};

module.exports = { initAlarmScheduler };
