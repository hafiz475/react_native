const Alarm = require('../models/Alarm');

// @desc    Get user alarms
// @route   GET /api/alarms
// @access  Private
const getAlarms = async (req, res) => {
  try {
    const alarms = await Alarm.find({ userId: req.user._id }).sort({ time: 1 });
    res.json({ success: true, count: alarms.length, data: alarms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new alarm
// @route   POST /api/alarms
// @access  Private
const createAlarm = async (req, res) => {
  try {
    const { time, days, sound, movementThreshold } = req.body;

    if (!time) {
      return res.status(400).json({ success: false, message: 'Please provide alarm time' });
    }

    const alarm = await Alarm.create({
      userId: req.user._id,
      time,
      days: days || [],
      sound: sound || 'azan.mp3',
      movementThreshold: movementThreshold || 100,
      active: true
    });

    res.status(201).json({ success: true, data: alarm });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update alarm details
// @route   PUT /api/alarms/:id
// @access  Private
const updateAlarm = async (req, res) => {
  try {
    let alarm = await Alarm.findById(req.params.id);

    if (!alarm) {
      return res.status(404).json({ success: false, message: 'Alarm not found' });
    }

    // Make sure user owns alarm
    if (alarm.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    alarm = await Alarm.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, data: alarm });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete alarm
// @route   DELETE /api/alarms/:id
// @access  Private
const deleteAlarm = async (req, res) => {
  try {
    const alarm = await Alarm.findById(req.params.id);

    if (!alarm) {
      return res.status(404).json({ success: false, message: 'Alarm not found' });
    }

    // Make sure user owns alarm
    if (alarm.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await Alarm.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Alarm removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAlarms,
  createAlarm,
  updateAlarm,
  deleteAlarm
};
