import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllUsers } from '../../api/userApi';
import { getJobs } from '../../api/jobApi';
import StatCard from '../../components/dashboard/StatCard';
import Loader from '../../components/common/Loader';

function UsersIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function BriefcaseIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
}

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [jobsCount, setJobsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getAllUsers({ limit: 5 }),
      getJobs({ limit: 1 }).then((r) => r.data.pagination?.total ?? 0),
    ])
      .then(([userRes, total]) => {
        if (cancelled) return;
        setUsers(userRes.data.users || []);
        setJobsCount(total);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <Loader />;

  const totalUsers = users.length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Overview and management</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
          <StatCard title="Total users" value={totalUsers} icon={UsersIcon} />
          <StatCard title="Total jobs" value={jobsCount} icon={BriefcaseIcon} />
        </div>

        <div className="mt-8 grid lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 dark:text-white">User management</h2>
              <Link to="/admin/users" className="text-sm text-primary hover:underline">
                Manage all
              </Link>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {users.slice(0, 5).map((u) => (
                <div key={u._id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{u.name}</p>
                    <p className="text-sm text-gray-500">{u.email}</p>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 dark:text-white">Job management</h2>
              <Link to="/admin/jobs" className="text-sm text-primary hover:underline">
                Manage all jobs
              </Link>
            </div>
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              View and moderate all jobs from the job management page.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
