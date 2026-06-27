const router = require('express').Router();
const auth = require('../middleware/auth');
const {
    getAllTopics, createTopic, updateTopic, deleteTopic, getTopicById
} = require('../controllers/topicController');

router.get('/', getAllTopics);
router.get('/:id', getTopicById);
router.post('/', auth, createTopic);
router.put('/:id', auth, updateTopic);
router.delete('/:id', auth, deleteTopic);

module.exports = router;