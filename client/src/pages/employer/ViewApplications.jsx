import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getEmployerJobs } from '../../api/jobApi';
import { getApplicationsByJob } from '../../api/applicationApi';
import { updateApplicationStatus } from '../../api/applicationApi';
import ApplicationCard from '../../components/application/ApplicationCard';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

export default function ViewApplications() {
  const [searchParams] = useSearchParams();
  const jobIdParam = searchParams.get('job');
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(jobIdParam || '');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingApps, setLoadingApps] = useState(false);

  useEffect(() => {
    getEmployerJobs()
      .then((res) => {
        const list = res.data.jobs || [];
        setJobs(list);
        if (!selectedJobId && list.length) setSelectedJobId(list[0]._id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (jobIdParam) setSelectedJobId(jobIdParam);
  }, [jobIdParam]);

  useEffect(() => {
    if (!selectedJobId) {
      setApplications([]);
      return;
    }
    setLoadingApps(true);
    getApplicationsByJob(selectedJobId)
      .then((res) => setApplications(res.data.applications || []))
      .catch(() => setApplications([]))
      .finally(() => setLoadingApps(false));
  }, [selectedJobId]);

  const handleStatusChange = async (appId, status) => {
    try {
      await updateApplicationStatus(appId, { status });
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status } : a))
      );
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">View applications</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Select a job to see applicants</p>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Job</label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full max-w-md rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2"
          >
            <option value="">Select job</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title} ({j.applicationCount || 0})
              </option>
            ))}
          </select>
        </div>

        {loadingApps ? (
          <Loader />
        ) : (
          <div className="mt-8 space-y-4">
            {applications.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
                <p className="text-gray-500 dark:text-gray-400">No applications for this job yet.</p>
              </div>
            ) : (
              applications.map((app) => (
                <ApplicationCard
                  key={app._id}
                  application={app}
                  isEmployer
                  onStatusChange={handleStatusChange}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
