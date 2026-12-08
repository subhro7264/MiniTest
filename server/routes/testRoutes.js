const router = require('express').Router();
const { startTest, submitTest, getHistory, getResult } = require('../controllers/testController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/start', startTest);
router.get('/history', getHistory); 
router.post('/:id/submit', submitTest);
router.get('/:id', getResult);

module.exports = router;
