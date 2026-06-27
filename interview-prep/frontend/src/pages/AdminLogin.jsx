import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const AdminLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/login', { username, password });
            login(res.data.token);
            toast.success('Logged in!');
            navigate('/admin');
        } catch (err) {
            toast.error('Invalid credentials');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-slate-950 transition-colors duration-200">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 p-8 rounded-xl shadow-lg w-80">
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Admin Login</h2>
                <input className="w-full p-2 mb-4 border border-gray-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
                <input type="password" className="w-full p-2 mb-4 border border-gray-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
                <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 font-semibold shadow transition-colors">Login</button>
            </form>
        </div>
    );
};

export default AdminLogin;