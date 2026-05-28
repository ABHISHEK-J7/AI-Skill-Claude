const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/courseController');

const router = express.Router();

router.get('/', ctrl.list); // public
router.get('/:id', ctrl.getById); // public

router.post('/', protect, authorize('admin'), ctrl.create);
router.put('/:id', protect, authorize('admin'), ctrl.update);
router.delete('/:id', protect, authorize('admin'), ctrl.remove);

module.exports = router;
