const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/taskController');

const router = express.Router();

router.use(protect);

router.get('/all', authorize('admin'), ctrl.listAll);
router.post('/', authorize('admin'), ctrl.create);
router.get('/trainer', authorize('trainer'), ctrl.trainerTasks);
router.get('/trainee', authorize('trainee'), ctrl.traineeTasks);
router.get('/:id', ctrl.getById);
router.put('/:id', authorize('admin'), ctrl.update);
router.patch('/:id/complete', authorize('trainer', 'trainee'), ctrl.markComplete);
router.delete('/:id', authorize('admin'), ctrl.remove);

module.exports = router;
