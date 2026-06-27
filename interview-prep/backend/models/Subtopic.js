const mongoose = require('mongoose');

const subtopicSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, default: '' },       // Markdown supported
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true }
});

module.exports = mongoose.model('Subtopic', subtopicSchema);