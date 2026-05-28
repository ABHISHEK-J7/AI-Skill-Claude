const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/batchController');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.get('/:id', ctrl.getById);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);
router.post('/:id/users', ctrl.addUser);
router.post('/:id/users/bulk', ctrl.bulkAddUsers);

module.exports = router;
