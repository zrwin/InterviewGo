const router = require('express').Router({ mergeParams: true });
const auth = require('../middleware/auth');
const {
    getSubtopicsByTopic, createSubtopic,
    updateSubtopic, deleteSubtopic, getSubtopicById
} = require('../controllers/subtopicController');

router.get('/', getSubtopicsByTopic);           // GET /api/topics/:topicId/subtopics
router.post('/', auth, createSubtopic);        // POST /api/topics/:topicId/subtopics
router.get('/:id', getSubtopicById);           // GET /api/subtopics/:id (separate route needed)
router.put('/:id', auth, updateSubtopic);
router.delete('/:id', auth, deleteSubtopic);

module.exports = router;