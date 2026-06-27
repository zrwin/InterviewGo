import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import MarkdownRenderer from '../components/MarkdownRenderer';

const SubtopicDetail = () => {
    const { id } = useParams();
    const [subtopic, setSubtopic] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        setSubtopic(null);
        setError(null);
        api.get(`/subtopics/${id}`)
            .then(res => {
                console.log('[SubtopicDetail] Fetched subtopic:', res.data);
                setSubtopic(res.data);
            })
            .catch(err => {
                console.error('[SubtopicDetail] Error fetching subtopic:', err);
                setError(err.response?.data?.msg || err.message || 'Failed to load subtopic');
            });
    }, [id]);

    if (error)
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-100 dark:from-slate-950 dark:to-indigo-950">
                <div className="flex flex-col items-center gap-4 text-center px-6">
                    <div className="text-5xl">⚠️</div>
                    <p className="text-gray-700 dark:text-gray-300 text-lg font-medium">Something went wrong</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{error}</p>
                    <Link to="/" className="mt-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition">
                        Go Home
                    </Link>
                </div>
            </div>
        );

    if (!subtopic)
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-100 dark:from-slate-950 dark:to-indigo-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium tracking-wide">Loading content…</p>
                </div>
            </div>
        );

    const topicName = subtopic.topic?.name || 'Topic';
    const topicIcon = subtopic.topic?.icon || '📘';
    const topicId = subtopic.topic?._id;
    const accentColor = subtopic.topic?.color || '#6366f1';

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 transition-colors duration-300">
            {/* Decorative blobs */}
            <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-indigo-200/30 dark:bg-indigo-800/10 blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-purple-200/30 dark:bg-purple-800/10 blur-3xl" />
            </div>

            <div className="max-w-4xl mx-auto px-6 py-10">
                {/* Breadcrumb */}
                <motion.nav
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                    className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-8 flex-wrap"
                >
                    <Link
                        to="/"
                        className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-200"
                    >
                        Home
                    </Link>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-300 dark:text-gray-600 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                    {topicId && (
                        <>
                            <Link
                                to={`/topics/${topicId}`}
                                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-200 flex items-center gap-1"
                            >
                                <span>{topicIcon}</span> {topicName}
                            </Link>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-300 dark:text-gray-600 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                            </svg>
                        </>
                    )}
                    <span className="text-gray-700 dark:text-gray-300 font-medium truncate">{subtopic.title}</span>
                </motion.nav>

                {/* Back button */}
                <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.1 }}
                    className="mb-6"
                >
                    {topicId && (
                        <Link
                            to={`/topics/${topicId}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/60 dark:bg-slate-800/60 backdrop-blur border border-gray-200/60 dark:border-slate-700/60 text-indigo-600 dark:text-indigo-400 font-medium text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all duration-200 shadow-sm"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            Back to {topicName}
                        </Link>
                    )}
                </motion.div>

                {/* Article content card */}
                <motion.article
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, type: 'spring', stiffness: 200, damping: 22 }}
                    className="relative overflow-hidden rounded-2xl border border-white/40 dark:border-slate-700/50 bg-white/80 dark:bg-slate-800/50 backdrop-blur-xl shadow-lg"
                >
                    {/* Accent top bar */}
                    <div
                        className="h-1.5 w-full"
                        style={{ background: `linear-gradient(90deg, ${accentColor}, ${accentColor}88, ${accentColor}44)` }}
                    />

                    <div className="p-8 md:p-10 lg:p-12">
                        {/* Title */}
                        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight mb-8">
                            {subtopic.title}
                        </h1>

                        {/* Divider */}
                        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-slate-700 to-transparent mb-8" />

                        {/* Markdown content */}
                        <MarkdownRenderer content={subtopic.content} />
                    </div>
                </motion.article>

                {/* Bottom navigation */}
                {topicId && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="mt-8 pb-10"
                    >
                        <Link
                            to={`/topics/${topicId}`}
                            className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/60 dark:bg-slate-800/60 backdrop-blur border border-gray-200/60 dark:border-slate-700/60 text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-300 shadow-sm hover:shadow-md"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="font-medium text-sm">All subtopics in <strong>{topicName}</strong></span>
                        </Link>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default SubtopicDetail;