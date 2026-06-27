const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    color: { type: String, default: '#4f46e5' }, // for fun UI cards
    icon: { type: String, default: '📘' }
});

module.exports = mongoose.model('Topic', topicSchema);