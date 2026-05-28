const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/moduleController');

const router = express.Router();

router.get('/course/:courseId', ctrl.listByCourse);
router.post('/', protect, authorize('admin'), ctrl.create);
router.put('/:id', protect, authorize('admin'), ctrl.update);
router.delete('/:id', protect, authorize('admin'), ctrl.remove);

module.exports = router;
