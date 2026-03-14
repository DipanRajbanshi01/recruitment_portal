import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEmployerJobs } from '../../api/jobApi';
import { getApplicationsByJob } from '../../api/applicationApi';
import StatCard from '../../components/dashboard/StatCard';
import ApplicationCard from '../../components/application/ApplicationCard';
import Loader from '../../components/common/Loader';

function BriefcaseIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
}

export default function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getEmployerJobs()
      .then((res) => {
        if (cancelled) return;
        const jobList = res.data.jobs || [];
        setJobs(jobList);
        const firstOpen = jobList.find((j) => j.status === 'open');
        if (firstOpen) {
          return getApplicationsByJob(firstOpen._id).then((appRes) => {
            if (!cancelled) setRecentApplications(appRes.data.applications?.slice(0, 5) || []);
          });
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const totalJobs = jobs.length;
  const activeJobs = jobs.filter((j) => j.status === 'open').length;
  const totalApplicants = jobs.reduce((acc, j) => acc + (j.applicationCount || 0), 0);
  const shortlisted = jobs.reduce((acc, j) => acc + (j.applicationCount || 0), 0);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Employer dashboard</h1>
          <Link
            to="/employer/post-job"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-blue-700"
          >
            Post a job
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Active jobs" value={activeJobs} icon={BriefcaseIcon} />
          <StatCard title="Total jobs" value={totalJobs} icon={BriefcaseIcon} />
          <StatCard title="Total applicants" value={totalApplicants} icon={BriefcaseIcon} />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your job listings</h2>
              <Link to="/employer/jobs" className="text-sm text-primary hover:underline">
                Manage jobs
              </Link>
            </div>
            <div className="space-y-3">
              {jobs.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No jobs posted yet.</p>
              ) : (
                jobs.slice(0, 5).map((job) => (
                  <Link
                    key={job._id}
                    to={`/employer/applications?job=${job._id}`}
                    className="block p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:shadow-md"
                  >
                    <p className="font-medium text-gray-900 dark:text-white">{job.title}</p>
                    <p className="text-sm text-gray-500">{job.applicationCount || 0} applicants</p>
                  </Link>
                ))
              )}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent applicants</h2>
              <Link to="/employer/applications" className="text-sm text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {recentApplications.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No applications yet.</p>
              ) : (
                recentApplications.map((app) => (
                  <ApplicationCard key={app._id} application={app} isEmployer />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
