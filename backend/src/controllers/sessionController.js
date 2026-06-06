const AlarmSession = require('../models/AlarmSession');
const Alarm = require('../models/Alarm');

// @desc    Create a new wake session
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res) => {
  try {
    const { alarmId, triggeredAt, stoppedAt, movementScore } = req.body;

    if (!alarmId || !triggeredAt || !stoppedAt || movementScore === undefined) {
      return res.status(400).json({ success: false, message: 'Missing session fields' });
    }

    const tAt = new Date(triggeredAt);
    const sAt = new Date(stoppedAt);
    const wakeupDuration = Math.max(0, Math.round((sAt - tAt) / 1000)); // in seconds

    const session = await AlarmSession.create({
      userId: req.user._id,
      alarmId,
      triggeredAt: tAt,
      stoppedAt: sAt,
      movementScore,
      wakeupDuration
    });

    res.status(201).json({ success: true, data: session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user sessions
// @route   GET /api/sessions
// @access  Private
const getSessions = async (req, res) => {
  try {
    const sessions = await AlarmSession.find({ userId: req.user._id })
      .populate('alarmId', 'time sound')
      .sort({ triggeredAt: -1 });

    res.json({ success: true, count: sessions.length, data: sessions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get aggregated session statistics
// @route   GET /api/sessions/stats
// @access  Private
const getSessionStats = async (req, res) => {
  try {
    const sessions = await AlarmSession.find({ userId: req.user._id }).sort({ triggeredAt: 1 });

    if (sessions.length === 0) {
      return res.json({
        success: true,
        stats: {
          totalSessions: 0,
          averageWakeDuration: 0,
          fastestWake: 0,
          weeklyWakeTimes: [0, 0, 0, 0, 0, 0, 0] // Sun-Sat
        }
      });
    }

    let totalDuration = 0;
    let fastest = Infinity;
    
    // Day of week mapping: Sun = 0, Mon = 1, ...
    // Let's extract last 7 days wake durations
    const weeklyWakeTimes = [0, 0, 0, 0, 0, 0, 0];
    const dayCounts = [0, 0, 0, 0, 0, 0, 0];

    sessions.forEach(sess => {
      totalDuration += sess.wakeupDuration;
      if (sess.wakeupDuration < fastest) {
        fastest = sess.wakeupDuration;
      }
      
      const day = new Date(sess.triggeredAt).getDay();
      weeklyWakeTimes[day] += sess.wakeupDuration;
      dayCounts[day] += 1;
    });

    // Calculate averages per day
    for (let i = 0; i < 7; i++) {
      if (dayCounts[i] > 0) {
        weeklyWakeTimes[i] = Math.round(weeklyWakeTimes[i] / dayCounts[i]);
      }
    }

    res.json({
      success: true,
      stats: {
        totalSessions: sessions.length,
        averageWakeDuration: Math.round(totalDuration / sessions.length),
        fastestWake: fastest === Infinity ? 0 : fastest,
        weeklyWakeTimes
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createSession,
  getSessions,
  getSessionStats
};
