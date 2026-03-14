import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEmployerJobs, deleteJob, updateJob } from '../../api/jobApi';
import { formatDate } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEmployerJobs()
      .then((res) => setJobs(res.data.jobs || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job? This cannot be undone.')) return;
    try {
      await deleteJob(id);
      setJobs((prev) => prev.filter((j) => j._id !== id));
      toast.success('Job deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateJob(id, { status });
      setJobs((prev) => prev.map((j) => (j._id === id ? { ...j, status } : j)));
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage jobs</h1>
          <Link
            to="/employer/post-job"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-blue-700"
          >
            Post a job
          </Link>
        </div>

        <div className="mt-6 space-y-4">
          {jobs.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No jobs yet.</p>
              <Link to="/employer/post-job" className="mt-4 inline-block text-primary hover:underline">
                Post your first job
              </Link>
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job._id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h2 className="font-semibold text-gray-900 dark:text-white">{job.title}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {job.applicationCount || 0} applicants · Posted {formatDate(job.createdAt)}
                  </p>
                  <span
                    className={`inline-block mt-2 text-xs px-2 py-0.5 rounded ${
                      job.status === 'open'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                        : job.status === 'closed'
                          ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={job.status}
                    onChange={(e) => handleStatusChange(job._id, e.target.value)}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm py-1.5 px-2"
                  >
                    <option value="open">Open</option>
                    <option value="paused">Paused</option>
                    <option value="closed">Closed</option>
                  </select>
                  <Link
                    to={`/employer/post-job/${job._id}`}
                    state={{ job }}
                    className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Edit
                  </Link>
                  <Link
                    to={`/employer/applications?job=${job._id}`}
                    className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Applications
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(job._id)}
                    className="px-3 py-1.5 rounded-lg border border-red-300 text-red-600 text-sm hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
