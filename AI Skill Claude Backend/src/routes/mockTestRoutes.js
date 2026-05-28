const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/mockTestController');

const router = express.Router();

router.use(protect);

router.post('/', authorize('admin'), ctrl.create);
router.get('/', ctrl.listAll);
router.get('/trainee', authorize('trainee'), ctrl.listForTrainee);
router.get('/course/:courseId', ctrl.listByCourse);
router.get('/:id', ctrl.getById);
router.put('/:id', authorize('admin'), ctrl.update);
router.delete('/:id', authorize('admin'), ctrl.remove);
router.patch('/:id/publish', authorize('admin'), ctrl.togglePublish);

module.exports = router;
