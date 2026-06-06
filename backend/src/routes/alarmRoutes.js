const express = require('express');
const router = express.Router();
const { getAlarms, createAlarm, updateAlarm, deleteAlarm } = require('../controllers/alarmController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getAlarms)
  .post(createAlarm);

router.route('/:id')
  .put(updateAlarm)
  .delete(deleteAlarm);

module.exports = router;
