const express = require('express');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/progressController');

const router = express.Router();

router.use(protect);

router.get('/:traineeId', ctrl.getForTrainee);
router.patch('/update', ctrl.updateProgress);

module.exports = router;
