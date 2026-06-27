const Topic = require('../models/Topic');

exports.getAllTopics = async (req, res) => {
    const topics = await Topic.find();
    res.json(topics);
};

exports.getTopicById = async (req, res) => {
    try {
        const topic = await Topic.findById(req.params.id);
        if (!topic) return res.status(404).json({ error: 'Topic not found' });
        res.json(topic);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createTopic = async (req, res) => {
    try {
        const topic = new Topic(req.body);
        await topic.save();
        res.status(201).json(topic);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateTopic = async (req, res) => {
    try {
        const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(topic);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteTopic = async (req, res) => {
    await Topic.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Topic deleted' });
};