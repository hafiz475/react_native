const express = require('express');
const router = express.Router();
const { createSession, getSessions, getSessionStats } = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getSessions)
  .post(createSession);

router.get('/stats', getSessionStats);

module.exports = router;
