const Subtopic = require('../models/Subtopic');

exports.getSubtopicsByTopic = async (req, res) => {
    try {
        console.log(`[SubtopicController] Fetching subtopics for topicId: ${req.params.topicId}`);
        const subtopics = await Subtopic.find({ topic: req.params.topicId });
        console.log(`[SubtopicController] Found ${subtopics.length} subtopics for topicId: ${req.params.topicId}`);
        res.json(subtopics);
    } catch (err) {
        console.error(`[SubtopicController] Error fetching subtopics for topicId ${req.params.topicId}:`, err);
        res.status(500).json({ error: err.message });
    }
};

exports.createSubtopic = async (req, res) => {
    try {
        console.log(`[SubtopicController] Creating subtopic for topicId: ${req.params.topicId} with payload:`, req.body);
        const subtopic = new Subtopic({
            ...req.body,
            topic: req.params.topicId
        });
        await subtopic.save();
        console.log(`[SubtopicController] Subtopic created successfully with ID: ${subtopic._id}`);
        res.status(201).json(subtopic);
    } catch (err) {
        console.error(`[SubtopicController] Error creating subtopic for topicId ${req.params.topicId}:`, err);
        res.status(500).json({ error: err.message });
    }
};

exports.getSubtopicById = async (req, res) => {
    try {
        console.log(`[SubtopicController] Fetching subtopic by ID: ${req.params.id}`);
        const subtopic = await Subtopic.findById(req.params.id).populate('topic');
        if (!subtopic) {
            console.log(`[SubtopicController] Subtopic with ID ${req.params.id} not found`);
            return res.status(404).json({ msg: 'Subtopic not found' });
        }
        console.log(`[SubtopicController] Successfully fetched subtopic: ${subtopic.title}`);
        res.json(subtopic);
    } catch (err) {
        console.error(`[SubtopicController] Error fetching subtopic with ID ${req.params.id}:`, err);
        res.status(500).json({ error: err.message });
    }
};

exports.updateSubtopic = async (req, res) => {
    try {
        console.log(`[SubtopicController] Updating subtopic ID: ${req.params.id} with payload:`, req.body);
        const subtopic = await Subtopic.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!subtopic) {
            console.log(`[SubtopicController] Subtopic for update with ID ${req.params.id} not found`);
            return res.status(404).json({ msg: 'Subtopic not found' });
        }
        console.log(`[SubtopicController] Subtopic ID ${req.params.id} updated successfully`);
        res.json(subtopic);
    } catch (err) {
        console.error(`[SubtopicController] Error updating subtopic with ID ${req.params.id}:`, err);
        res.status(500).json({ error: err.message });
    }
};

exports.deleteSubtopic = async (req, res) => {
    try {
        console.log(`[SubtopicController] Deleting subtopic ID: ${req.params.id}`);
        const result = await Subtopic.findByIdAndDelete(req.params.id);
        if (!result) {
            console.log(`[SubtopicController] Subtopic for deletion with ID ${req.params.id} not found`);
            return res.status(404).json({ msg: 'Subtopic not found' });
        }
        console.log(`[SubtopicController] Subtopic ID ${req.params.id} deleted successfully`);
        res.json({ msg: 'Subtopic deleted' });
    } catch (err) {
        console.error(`[SubtopicController] Error deleting subtopic with ID ${req.params.id}:`, err);
        res.status(500).json({ error: err.message });
    }
};