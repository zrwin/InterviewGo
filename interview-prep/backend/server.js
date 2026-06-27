require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { seedAdmin } = require('./controllers/authController');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/topics', require('./routes/topics'));
// For subtopics we mount under a topic scope and also a direct route
const subtopicRouter = require('./routes/subtopics');
app.use('/api/topics/:topicId/subtopics', subtopicRouter);
// direct access to a subtopic by id (used by detail page)
app.get('/api/subtopics/:id', require('./controllers/subtopicController').getSubtopicById);

// Connect DB and start
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('MongoDB connected');
        await seedAdmin(); // ensures an admin user exists
        app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
    })
    .catch(err => console.error(err));