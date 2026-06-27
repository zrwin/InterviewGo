import { useEffect, useRef, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { autoFormatToMarkdown, beautifyExistingMarkdown } from '../utils/autoFormatMarkdown';

const ManageSubtopics = () => {
    const [topics, setTopics] = useState([]);
    const [selectedTopicId, setSelectedTopicId] = useState('');
    const [subtopics, setSubtopics] = useState([]);

    const [form, setForm] = useState({ title: '', content: '' });
    const [editingId, setEditingId] = useState(null);
    const [showPreview, setShowPreview] = useState(false);
    const textareaRef = useRef(null);

    /* ── Auto-format pasted text → Markdown ── */
    const handlePaste = (e) => {
        const pastedText = e.clipboardData.getData('text/plain');
        if (!pastedText || pastedText.length < 15) return; // too short

        const formatted = autoFormatToMarkdown(pastedText);

        // If nothing changed, let the browser handle it normally
        if (formatted === pastedText) return;

        e.preventDefault();

        const textarea = e.target;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const current = form.content;

        const newValue =
            current.substring(0, start) + formatted + current.substring(end);
        setForm((prev) => ({ ...prev, content: newValue }));

        // Restore cursor after React re-render
        const newPos = start + formatted.length;
        setTimeout(() => {
            if (textareaRef.current) {
                textareaRef.current.selectionStart = newPos;
                textareaRef.current.selectionEnd = newPos;
            }
        }, 0);

        toast.success('Auto-formatted to Markdown ✨', { duration: 2000 });
    };

    /* ── Manual format button ── */
    const handleManualFormat = () => {
        if (!form.content.trim()) return;
        let formatted = autoFormatToMarkdown(form.content);
        // If autoFormat didn't change anything (already has fences),
        // try beautifying code blocks inside existing markdown
        if (formatted === form.content) {
            formatted = beautifyExistingMarkdown(form.content);
        }
        if (formatted !== form.content) {
            setForm((prev) => ({ ...prev, content: formatted }));
            toast.success('Content formatted to Markdown ✨', { duration: 2000 });
        } else {
            toast('Content is already formatted', { icon: 'ℹ️', duration: 2000 });
        }
    };

    // Fetch all topics first to populate dropdown
    const fetchTopics = async () => {
        try {
            const res = await api.get('/topics');
            setTopics(res.data);
            if (res.data.length > 0 && !selectedTopicId) {
                setSelectedTopicId(res.data[0]._id);
            }
        } catch (err) {
            toast.error('Error fetching topics');
        }
    };

    // Fetch subtopics for currently selected topic
    const fetchSubtopics = async () => {
        if (!selectedTopicId) return;
        try {
            const res = await api.get(`/topics/${selectedTopicId}/subtopics`);
            setSubtopics(res.data);
        } catch (err) {
            toast.error('Error fetching subtopics');
        }
    };

    useEffect(() => {
        fetchTopics();
    }, []);

    useEffect(() => {
        fetchSubtopics();
    }, [selectedTopicId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedTopicId) {
            toast.error('Please select a topic first.');
            return;
        }
        try {
            if (editingId) {
                await api.put(`/topics/${selectedTopicId}/subtopics/${editingId}`, form);
                toast.success('Subtopic updated!');
            } else {
                await api.post(`/topics/${selectedTopicId}/subtopics`, form);
                toast.success('Subtopic created!');
            }
            setForm({ title: '', content: '' });
            setEditingId(null);
            fetchSubtopics();
        } catch (err) {
            toast.error('Error saving subtopic');
        }
    };

    const editSubtopic = (subtopic) => {
        setForm({ title: subtopic.title, content: subtopic.content });
        setEditingId(subtopic._id);
    };

    const deleteSubtopic = async (id) => {
        if (window.confirm('Delete this subtopic?')) {
            try {
                await api.delete(`/topics/${selectedTopicId}/subtopics/${id}`);
                toast.success('Subtopic deleted');
                fetchSubtopics();
            } catch (err) {
                toast.error('Error deleting subtopic');
            }
        }
    };

    return (
        <div className="space-y-8 text-gray-900 dark:text-gray-100">
            <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Manage Subtopics</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Add, update, or remove subtopics for your prep modules.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                <label className="font-semibold text-gray-700 dark:text-gray-200 text-lg">Select Topic:</label>
                <select
                    className="p-3 border border-gray-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-700 dark:text-gray-200"
                    value={selectedTopicId}
                    onChange={(e) => {
                        setSelectedTopicId(e.target.value);
                        setEditingId(null);
                        setForm({ title: '', content: '' });
                    }}
                >
                    {topics.length === 0 && <option value="">No topics available</option>}
                    {topics.map((t) => (
                        <option key={t._id} value={t._id}>
                            {t.icon} {t.name}
                        </option>
                    ))}
                </select>
            </div>

            {selectedTopicId && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Add/Edit Form */}
                    <div className="bg-gray-50 dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm h-fit">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">
                            {editingId ? '📝 Edit Subtopic' : '➕ Add Subtopic'}
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Title</label>
                                <input
                                    className="w-full p-3 border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Enter subtopic title"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Content (Markdown supported)</label>
                                    <div className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-slate-700">
                                        <button
                                            type="button"
                                            onClick={() => setShowPreview(false)}
                                            className={`px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${!showPreview
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-white dark:bg-slate-900 text-gray-500 dark:text-gray-400 hover:text-gray-700'
                                                }`}
                                        >
                                            ✏️ Write
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowPreview(true)}
                                            className={`px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${showPreview
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-white dark:bg-slate-900 text-gray-500 dark:text-gray-400 hover:text-gray-700'
                                                }`}
                                        >
                                            👁️ Preview
                                        </button>
                                    </div>
                                </div>
                                {showPreview ? (
                                    <div className="w-full border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 p-4 min-h-[16rem] max-h-[32rem] overflow-y-auto">
                                        <MarkdownRenderer content={form.content} />
                                    </div>
                                ) : (<div>
                                    <textarea
                                        ref={textareaRef}
                                        className="w-full p-3 border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-64 font-mono text-sm"
                                        placeholder={`Paste plain text here — it auto-formats to Markdown!\n\nExample paste:\n1. JSX\nJSX is a syntax extension…\n\nExample:\njsx\nconst el = <h1>Hello</h1>;\nRules: use className not class.`}
                                        value={form.content}
                                        onChange={(e) => setForm({ ...form, content: e.target.value })}
                                        onPaste={handlePaste}
                                    />
                                    <div className="flex gap-2 mt-2">
                                        <button
                                            type="button"
                                            onClick={handleManualFormat}
                                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                                            </svg>
                                            Auto-format
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                navigator.clipboard.writeText(`## Section Heading\n\nRegular text with **bold** and \`inline code\`.\n\n- Bullet point 1\n- Bullet point 2\n\n\`\`\`jsx\nconst App = () => <h1>Hello</h1>;\n\`\`\`\n\n> Blockquote for tips or notes`);
                                                toast.success('Template copied!', { duration: 1500 });
                                            }}
                                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 transition-colors cursor-pointer"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                                                <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                                                <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                                            </svg>
                                            Copy Template
                                        </button>
                                    </div>
                                </div>
                                )}
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="flex-grow bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition"
                                >
                                    {editingId ? 'Update' : 'Create'} Subtopic
                                </button>
                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingId(null);
                                            setForm({ title: '', content: '' });
                                        }}
                                        className="bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 px-6 py-3 rounded-xl font-semibold transition"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Subtopics List */}
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Existing Subtopics</h3>
                        {subtopics.length === 0 ? (
                            <div className="p-8 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-2xl text-center text-gray-400 dark:text-gray-500">
                                No subtopics found for this topic. Add one to get started!
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-[550px] overflow-y-auto pr-2">
                                {subtopics.map((st) => (
                                    <div
                                        key={st._id}
                                        className="p-4 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl shadow-sm flex justify-between items-center hover:border-indigo-100 dark:hover:border-indigo-950 transition"
                                    >
                                        <div>
                                            <h4 className="font-semibold text-gray-800 dark:text-gray-100">{st.title}</h4>
                                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                                {st.content ? `${st.content.substring(0, 60)}...` : 'No content'}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => editSubtopic(st)}
                                                className="text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 p-2 rounded-lg transition font-medium"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => deleteSubtopic(st._id)}
                                                className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-slate-800 p-2 rounded-lg transition font-medium"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageSubtopics;
