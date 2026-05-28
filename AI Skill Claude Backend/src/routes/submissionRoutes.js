const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/submissionController');

const router = express.Router();

router.use(protect);

router.post('/', authorize('trainee'), ctrl.create);
router.get('/mine', authorize('trainee'), ctrl.listMine);
router.get('/all', authorize('admin'), ctrl.listAll);
router.get('/trainer', authorize('trainer'), ctrl.listForTrainer);
router.get('/task/:taskId', authorize('admin', 'trainer'), ctrl.listByTask);
router.put('/:id/feedback', authorize('admin', 'trainer'), ctrl.giveFeedback);

module.exports = router;
