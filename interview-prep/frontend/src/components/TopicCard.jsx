import { Link } from 'react-router-dom';

const TopicCard = ({ topic }) => {
    return (
        <Link
            to={`/topics/${topic._id}`}
            className="block p-6 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            style={{ borderLeft: `6px solid ${topic.color || '#4f46e5'}` }}
        >
            <div className="flex items-center gap-4 mb-4">
                <span className="text-4xl filter drop-shadow-sm">{topic.icon || '📘'}</span>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{topic.name}</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3 leading-relaxed">
                {topic.description || 'Explore subtopics, questions, and revision notes.'}
            </p>
        </Link>
    );
};

export default TopicCard;
