const mongoose = require('mongoose');

const alarmSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    alarmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Alarm',
      required: true
    },
    triggeredAt: {
      type: Date,
      required: true
    },
    stoppedAt: {
      type: Date,
      required: true
    },
    movementScore: {
      type: Number,
      required: true
    },
    wakeupDuration: {
      type: Number, // duration in seconds
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('AlarmSession', alarmSessionSchema);
