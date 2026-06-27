import { useEffect, useState } from 'react';
import api from '../services/api';
import TopicCard from '../components/TopicCard';
import { motion } from 'framer-motion';

const Home = () => {
    const [topics, setTopics] = useState([]);

    useEffect(() => {
        api.get('/topics').then(res => setTopics(res.data));
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 dark:from-slate-950 dark:to-indigo-950 p-8 transition-colors duration-200">
            <h1 className="text-5xl font-extrabold text-center mb-12 text-gray-800 dark:text-gray-100">
                📚 Interview Prep
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {topics.map((topic, index) => (
                    <motion.div
                        key={topic._id}
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <TopicCard topic={topic} />
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Home;