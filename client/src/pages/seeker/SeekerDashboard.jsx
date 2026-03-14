import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyApplications } from '../../api/applicationApi';
import { getMe } from '../../api/authApi';
import StatCard from '../../components/dashboard/StatCard';
import ApplicationCard from '../../components/application/ApplicationCard';
import JobCard from '../../components/job/JobCard';
import Loader from '../../components/common/Loader';
import { withdrawApplication } from '../../api/applicationApi';
import toast from 'react-hot-toast';

function BriefcaseIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
}

export default function SeekerDashboard() {
  const [applications, setApplications] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getMyApplications({ limit: 10 }), getMe()])
      .then(([appRes, meRes]) => {
        if (cancelled) return;
        setApplications(appRes.data.applications || []);
        setUser(meRes.data.user);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === 'pending').length,
    shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
    accepted: applications.filter((a) => a.status === 'accepted').length,
  };

  const profileComplete = () => {
    if (!user) return 0;
    let n = 0;
    if (user.name) n++;
    if (user.email) n++;
    if (user.skills?.length) n++;
    if (user.resume) n++;
    return Math.round((n / 4) * 100);
  };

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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your job search</p>
          <div className="mt-4 p-4 rounded-xl bg-primary/10 border border-primary/20">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Profile completion: {profileComplete()}%
            </p>
            <div className="mt-2 h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${profileComplete()}%` }}
              />
            </div>
            <Link to="/seeker/profile" className="mt-2 inline-block text-sm text-primary hover:underline">
              Complete profile
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total applications" value={stats.total} icon={BriefcaseIcon} />
          <StatCard title="Pending" value={stats.pending} icon={BriefcaseIcon} />
          <StatCard title="Shortlisted" value={stats.shortlisted} icon={BriefcaseIcon} />
          <StatCard title="Accepted" value={stats.accepted} icon={BriefcaseIcon} />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent applications</h2>
              <Link to="/seeker/applications" className="text-sm text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {applications.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No applications yet.</p>
              ) : (
                applications.slice(0, 5).map((app) => (
                  <ApplicationCard
                    key={app._id}
                    application={app}
                    onWithdraw={handleWithdraw}
                  />
                ))
              )}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Saved jobs</h2>
              <Link to="/jobs" className="text-sm text-primary hover:underline">
                Browse jobs
              </Link>
            </div>
            <div className="space-y-3">
              {user?.savedJobs?.length ? (
                user.savedJobs.slice(0, 3).map((job) => (
                  <JobCard key={job._id} job={job} showApply />
                ))
              ) : (
                <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No saved jobs.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
