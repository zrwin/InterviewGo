import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MarkdownRenderer from '../components/MarkdownRenderer';

const TopicDetail = () => {
    const { id } = useParams();
    const [topic, setTopic] = useState(null);
    const [subtopics, setSubtopics] = useState([]);
    const [loadingSubtopics, setLoadingSubtopics] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        setTopic(null);
        setSubtopics([]);
        setLoadingSubtopics(true);
        setActiveIndex(0);

        api.get(`/topics/${id}`, { signal: controller.signal })
            .then(res => setTopic(res.data))
            .catch(err => {
                if (!controller.signal.aborted) {
                    console.error('[TopicDetail] Error fetching topic:', err);
                }
            });

        api.get(`/topics/${id}/subtopics`, { signal: controller.signal })
            .then(res => {
                setSubtopics(res.data);
                setLoadingSubtopics(false);
            })
            .catch(err => {
                if (!controller.signal.aborted) {
                    console.error('[TopicDetail] Error fetching subtopics:', err);
                    setLoadingSubtopics(false);
                }
            });

        return () => controller.abort();
    }, [id]);

    // Loading state
    if (!topic)
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-100 dark:from-slate-950 dark:to-indigo-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium tracking-wide">Loading topic…</p>
                </div>
            </div>
        );

    const accentColor = topic.color || '#6366f1';
    const activeSubtopic = subtopics[activeIndex] || null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 transition-colors duration-300">
            {/* Decorative blobs */}
            <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-indigo-200/20 dark:bg-indigo-800/10 blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-purple-200/20 dark:bg-purple-800/10 blur-3xl" />
            </div>

            <div className="flex min-h-screen">
                {/* ───────────── SIDEBAR ───────────── */}
                <AnimatePresence>
                    {sidebarOpen && (
                        <motion.aside
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 320, opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="flex-shrink-0 overflow-hidden border-r border-gray-200 dark:border-slate-700/60 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl"
                        >
                            <div className="w-[320px] h-full flex flex-col">
                                {/* Sidebar header — topic info */}
                                <div className="p-5 border-b border-gray-200 dark:border-slate-700/60">
                                    <Link
                                        to="/"
                                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors mb-3"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                        All Topics
                                    </Link>
                                    <div className="flex items-center gap-3">
                                        <span
                                            className="text-2xl flex-shrink-0 p-2 rounded-xl"
                                            style={{ background: `${accentColor}15` }}
                                        >
                                            {topic.icon || '📘'}
                                        </span>
                                        <div className="min-w-0">
                                            <h2 className="text-lg font-bold text-gray-900 dark:text-white truncate leading-tight">
                                                {topic.name}
                                            </h2>
                                            <span className="text-xs text-gray-400 dark:text-gray-500">
                                                {subtopics.length} {subtopics.length === 1 ? 'subtopic' : 'subtopics'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Subtopic list */}
                                <nav className="flex-1 overflow-y-auto py-2 px-3">
                                    {loadingSubtopics ? (
                                        <div className="flex justify-center py-10">
                                            <div className="w-6 h-6 border-3 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                                        </div>
                                    ) : subtopics.length === 0 ? (
                                        <div className="text-center py-10">
                                            <p className="text-gray-400 dark:text-gray-500 text-sm">No subtopics yet</p>
                                        </div>
                                    ) : (
                                        <ul className="space-y-1">
                                            {subtopics.map((st, idx) => {
                                                const isActive = idx === activeIndex;
                                                return (
                                                    <li key={st._id}>
                                                        <button
                                                            onClick={() => setActiveIndex(idx)}
                                                            className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group cursor-pointer
                                                                ${isActive
                                                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm'
                                                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-gray-200'
                                                                }`}
                                                        >
                                                            <span
                                                                className={`flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold transition-colors
                                                                    ${isActive
                                                                        ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                                                                        : 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-gray-500 group-hover:bg-gray-200 dark:group-hover:bg-slate-600'
                                                                    }`}
                                                            >
                                                                {String(idx + 1).padStart(2, '0')}
                                                            </span>
                                                            <span className="text-sm font-medium truncate">
                                                                {st.title}
                                                            </span>
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    )}
                                </nav>
                            </div>
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* ───────────── MAIN CONTENT ───────────── */}
                <main className="flex-1 min-w-0 flex flex-col">
                    {/* Top bar with toggle + breadcrumb */}
                    <div className="sticky top-0 z-20 flex items-center gap-3 px-6 py-3 border-b border-gray-200/60 dark:border-slate-700/40 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl">
                        <button
                            onClick={() => setSidebarOpen(prev => !prev)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors text-gray-500 dark:text-gray-400 cursor-pointer"
                            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                {sidebarOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                )}
                            </svg>
                        </button>
                        <div className="h-5 w-px bg-gray-200 dark:bg-slate-700" />
                        <nav className="flex items-center gap-1.5 text-sm text-gray-400 dark:text-gray-500 overflow-hidden">
                            <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex-shrink-0">
                                Home
                            </Link>
                            <span className="flex-shrink-0">/</span>
                            <span className="text-gray-600 dark:text-gray-300 font-medium flex-shrink-0">{topic.icon} {topic.name}</span>
                            {activeSubtopic && (
                                <>
                                    <span className="flex-shrink-0">/</span>
                                    <span className="text-gray-800 dark:text-gray-100 font-medium truncate">{activeSubtopic.title}</span>
                                </>
                            )}
                        </nav>
                    </div>

                    {/* Content area */}
                    <div className="flex-1 overflow-y-auto">
                        {loadingSubtopics ? (
                            <div className="flex items-center justify-center py-32">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Loading content…</p>
                                </div>
                            </div>
                        ) : !activeSubtopic ? (
                            <div className="flex items-center justify-center py-32">
                                <div className="text-center">
                                    <div className="text-5xl mb-4">📭</div>
                                    <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">No subtopics yet</p>
                                    <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Check back later for new content.</p>
                                </div>
                            </div>
                        ) : (
                            <motion.div
                                key={activeSubtopic._id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className="max-w-4xl mx-auto px-8 py-10"
                            >
                                {/* Subtopic title */}
                                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight mb-2">
                                    {activeSubtopic.title}
                                </h1>
                                <div className="flex items-center gap-3 mb-8">
                                    <span
                                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                        style={{ background: `${accentColor}15`, color: accentColor }}
                                    >
                                        {topic.icon} {topic.name}
                                    </span>
                                    <span className="text-xs text-gray-400 dark:text-gray-500">
                                        {activeIndex + 1} of {subtopics.length}
                                    </span>
                                </div>

                                {/* Divider */}
                                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-slate-700 to-transparent mb-8" />

                                {/* Markdown content */}
                                <MarkdownRenderer content={activeSubtopic.content} />

                                {/* Prev / Next navigation */}
                                {subtopics.length > 1 && (
                                    <div className="flex items-center justify-between mt-12 pt-8 border-t border-gray-200 dark:border-slate-700/60">
                                        {activeIndex > 0 ? (
                                            <button
                                                onClick={() => setActiveIndex(activeIndex - 1)}
                                                className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all duration-200 cursor-pointer"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 group-hover:text-indigo-500 group-hover:-translate-x-0.5 transition-all" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                                <div className="text-left">
                                                    <div className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500 font-semibold">Previous</div>
                                                    <div className="text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[200px] truncate">{subtopics[activeIndex - 1].title}</div>
                                                </div>
                                            </button>
                                        ) : <div />}
                                        {activeIndex < subtopics.length - 1 ? (
                                            <button
                                                onClick={() => setActiveIndex(activeIndex + 1)}
                                                className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all duration-200 cursor-pointer"
                                            >
                                                <div className="text-right">
                                                    <div className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500 font-semibold">Next</div>
                                                    <div className="text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[200px] truncate">{subtopics[activeIndex + 1].title}</div>
                                                </div>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        ) : <div />}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </div>
                </main>
            </div>

            {/* Mobile sidebar overlay */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/20 z-30 md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default TopicDetail;