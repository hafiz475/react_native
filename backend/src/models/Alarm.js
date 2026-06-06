const mongoose = require('mongoose');

const alarmSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    time: {
      type: String, // "HH:MM" 24h format
      required: [true, 'Please specify alarm time']
    },
    days: {
      type: [String], // ["Mon", "Tue", "Wed", ...]
      default: []
    },
    active: {
      type: Boolean,
      default: true
    },
    sound: {
      type: String,
      default: 'azan.mp3'
    },
    movementThreshold: {
      type: Number,
      default: 100
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Alarm', alarmSchema);
