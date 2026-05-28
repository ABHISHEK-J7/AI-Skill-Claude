const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/dashboardController');

const router = express.Router();

router.use(protect);

router.get('/admin', authorize('admin'), ctrl.adminStats);
router.get('/trainer', authorize('trainer'), ctrl.trainerStats);
router.get('/trainee', authorize('trainee'), ctrl.traineeStats);

module.exports = router;
