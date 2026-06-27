import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const ManageTopics = () => {
    const [topics, setTopics] = useState([]);
    const [form, setForm] = useState({ name: '', description: '', color: '#4f46e5', icon: '📘' });
    const [editingId, setEditingId] = useState(null);

    const fetchTopics = async () => {
        const res = await api.get('/topics');
        setTopics(res.data);
    };

    useEffect(() => { fetchTopics(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/topics/${editingId}`, form);
                toast.success('Topic updated!');
            } else {
                await api.post('/topics', form);
                toast.success('Topic created!');
            }
            setForm({ name: '', description: '', color: '#4f46e5', icon: '📘' });
            setEditingId(null);
            fetchTopics();
        } catch (err) {
            toast.error('Error saving topic');
        }
    };

    const editTopic = (topic) => {
        setForm({ name: topic.name, description: topic.description, color: topic.color, icon: topic.icon });
        setEditingId(topic._id);
    };

    const deleteTopic = async (id) => {
        if (window.confirm('Delete this topic?')) {
            await api.delete(`/topics/${id}`);
            toast.success('Topic deleted');
            fetchTopics();
        }
    };

    return (
        <div className="p-8 text-gray-900 dark:text-gray-100">
            <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">Manage Topics</h2>
            <form onSubmit={handleSubmit} className="mb-8 bg-gray-50 dark:bg-slate-800 border border-transparent dark:border-slate-700 p-6 rounded-xl grid grid-cols-2 gap-4">
                <input className="p-2 border border-gray-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Topic name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                <input className="p-2 border border-gray-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                <input className="p-2 border border-gray-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900 h-10 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer" type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} />
                <input className="p-2 border border-gray-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Icon (emoji)" value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} />
                <button type="submit" className="col-span-2 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 font-semibold shadow transition-colors">
                    {editingId ? 'Update' : 'Add'} Topic
                </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {topics.map(t => (
                    <div key={t._id} className="p-4 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl flex justify-between items-center shadow-sm">
                        <div>
                            <span className="text-2xl">{t.icon}</span> <strong className="text-gray-900 dark:text-gray-100">{t.name}</strong>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t.description}</p>
                        </div>
                        <div>
                            <button onClick={() => editTopic(t)} className="text-indigo-600 dark:text-indigo-400 mr-2 hover:underline font-medium">Edit</button>
                            <button onClick={() => deleteTopic(t._id)} className="text-red-600 dark:text-red-400 hover:underline font-medium">Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ManageTopics;