import { Link, Outlet, useLocation } from 'react-router-dom';

const AdminDashboard = () => {
    const location = useLocation();
    const currentPath = location.pathname;

    const isActive = (path) => {
        if (path === '/admin' && currentPath === '/admin') return true;
        return currentPath.includes(path) && path !== '/admin';
    };

    const linkClasses = (path) =>
        `px-4 py-2 rounded-lg font-medium transition ${
            isActive(path)
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400'
        }`;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col transition-colors duration-200">
            <div className="max-w-6xl w-full mx-auto p-6 flex-grow">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-gray-100">Admin Panel</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage topics, subtopics, and content.</p>
                    </div>
                    <div className="flex gap-2 bg-white dark:bg-slate-900 p-1.5 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800">
                        <Link to="/admin/topics" className={linkClasses('/admin/topics')}>
                            Topics
                        </Link>
                        <Link to="/admin/subtopics" className={linkClasses('/admin/subtopics')}>
                            Subtopics
                        </Link>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 min-h-[500px]">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
