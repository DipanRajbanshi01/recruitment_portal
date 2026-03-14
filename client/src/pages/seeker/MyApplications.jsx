import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyApplications } from '../../api/applicationApi';
import ApplicationCard from '../../components/application/ApplicationCard';
import Loader from '../../components/common/Loader';
import { withdrawApplication } from '../../api/applicationApi';
import toast from 'react-hot-toast';
import { APPLICATION_STATUS } from '../../utils/constants';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [view, setView] = useState('list');

  useEffect(() => {
    let cancelled = false;
    getMyApplications({ limit: 50, ...(statusFilter && { status: statusFilter }) })
      .then((res) => {
        if (!cancelled) setApplications(res.data.applications || []);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [statusFilter]);

  const handleWithdraw = async (id) => {
    try {
      await withdrawApplication(id);
      setApplications((prev) => prev.filter((a) => a._id !== id));
      toast.success('Application withdrawn');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My applications</h1>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm py-2 px-3"
            >
              <option value="">All statuses</option>
              {Object.entries(APPLICATION_STATUS).map(([value, { label }]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <div className="flex rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
              <button
                type="button"
                onClick={() => setView('list')}
                className={`px-3 py-2 text-sm ${view === 'list' ? 'bg-primary text-white' : 'bg-white dark:bg-gray-800'}`}
              >
                List
              </button>
              <button
                type="button"
                onClick={() => setView('card')}
                className={`px-3 py-2 text-sm ${view === 'card' ? 'bg-primary text-white' : 'bg-white dark:bg-gray-800'}`}
              >
                Cards
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6">
          {applications.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400">No applications yet.</p>
              <Link to="/jobs" className="mt-4 inline-block text-primary hover:underline">
                Browse jobs
              </Link>
            </div>
          ) : (
            <div className={view === 'card' ? 'grid gap-4' : 'space-y-4'}>
              {applications.map((app) => (
                <ApplicationCard
                  key={app._id}
                  application={app}
                  onWithdraw={handleWithdraw}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
