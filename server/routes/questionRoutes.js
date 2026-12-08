const router = require('express').Router();
const { listQuestions, createQuestion, deleteQuestion } = require('../controllers/questionController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.route('/').get(listQuestions).post(createQuestion);
router.delete('/:id', deleteQuestion);

module.exports = router;
