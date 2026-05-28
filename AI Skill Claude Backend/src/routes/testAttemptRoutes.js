const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/testAttemptController');

const router = express.Router();

router.use(protect);

router.post('/start', authorize('trainee'), ctrl.start);
router.post('/submit', authorize('trainee'), ctrl.submit);
router.get('/my-results', authorize('trainee'), ctrl.myResults);
router.get('/:id', ctrl.getResult);

module.exports = router;
