import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getJobById, getJobs, saveJob } from '../api/jobApi';
import { applyToJob } from '../api/applicationApi';
import { formatDate } from '../utils/formatDate';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

const typeColors = {
  'full-time': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  'part-time': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  remote: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  contract: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  internship: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
};

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const res = await getJobById(id);
        if (cancelled) return;
        setJob(res.data.job);
        if (user?.savedJobs) {
          const ids = user.savedJobs.map((j) => (typeof j === 'object' ? j._id : j));
          setSaved(ids.includes(res.data.job._id));
        }
      } catch (err) {
        if (!cancelled) setJob(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => { cancelled = true; };
  }, [id, user?._id]);

  useEffect(() => {
    if (!job) return;
    let cancelled = false;
    getJobs({ limit: 4, sort: '-createdAt' })
      .then((res) => {
        if (cancelled) return;
        const others = (res.data.jobs || []).filter((j) => j._id !== job._id).slice(0, 3);
        setSimilarJobs(others);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [job?._id]);

  const handleSave = async () => {
    if (!user) {
      toast.error('Please log in to save jobs');
      return;
    }
    try {
      const { saveJob: saveJobApi } = await import('../api/jobApi');
      const { data } = await saveJobApi(id);
      setSaved(data.saved);
      toast.success(data.saved ? 'Job saved' : 'Job unsaved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to apply');
      return;
    }
    if (user.role !== 'seeker') {
      toast.error('Only job seekers can apply');
      return;
    }
    if (!user.resume && !resumeFile) {
      toast.error('Please upload a resume or add one to your profile');
      return;
    }
    setApplying(true);
    try {
      await applyToJob({ jobId: id, coverLetter }, resumeFile || undefined);
      toast.success('Application submitted');
      setApplyModalOpen(false);
      setCoverLetter('');
      setResumeFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  if (loading) return <Loader />;
  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Job not found</h1>
          <Link to="/jobs" className="mt-4 inline-block text-primary hover:underline">Back to jobs</Link>
        </div>
      </div>
    );
  }

  const salaryStr =
    job.salary?.min != null || job.salary?.max != null
      ? `$${job.salary?.min?.toLocaleString() ?? '—'} - $${job.salary?.max?.toLocaleString() ?? '—'}`
      : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{job.title}</h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">{job.company}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {job.location && <span className="text-sm text-gray-500">{job.location}</span>}
                    <span className={`text-sm px-2 py-0.5 rounded-full font-medium ${typeColors[job.type] || ''}`}>
                      {job.type?.replace('-', ' ')}
                    </span>
                    {job.experience && (
                      <span className="text-sm text-gray-500">Experience: {job.experience}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {user && user.role === 'seeker' && (
                    <>
                      <button
                        type="button"
                        onClick={handleSave}
                        className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        {saved ? 'Saved' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setApplyModalOpen(true)}
                        className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-blue-700"
                      >
                        Apply now
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(shareUrl).then(() => toast.success('Link copied'))}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                    title="Share"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                  </button>
                </div>
              </div>
              {salaryStr && <p className="mt-4 text-gray-700 dark:text-gray-300">{salaryStr}</p>}
              <div className="mt-6 prose dark:prose-invert max-w-none">
                <h3 className="text-lg font-semibold">Description</h3>
                <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">{job.description}</p>
                {job.responsibilities?.length > 0 && (
                  <>
                    <h3 className="text-lg font-semibold mt-6">Responsibilities</h3>
                    <ul className="list-disc pl-6 space-y-1">
                      {job.responsibilities.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </>
                )}
                {job.requirements?.length > 0 && (
                  <>
                    <h3 className="text-lg font-semibold mt-6">Requirements</h3>
                    <ul className="list-disc pl-6 space-y-1">
                      {job.requirements.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </>
                )}
                {job.skills?.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {job.skills.map((s) => (
                      <span
                        key={s}
                        className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-sm"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <p className="mt-6 text-sm text-gray-500">
                Posted {formatDate(job.createdAt)}
                {job.deadline && ` · Deadline ${formatDate(job.deadline)}`}
              </p>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 sticky top-24">
              <h3 className="font-semibold text-gray-900 dark:text-white">Company</h3>
              {job.postedBy?.companyLogo ? (
                <img
                  src={job.postedBy.companyLogo}
                  alt=""
                  className="mt-2 w-16 h-16 rounded-lg object-cover"
                />
              ) : (
                <div className="mt-2 w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                  {job.company?.charAt(0)?.toUpperCase()}
                </div>
              )}
              <p className="mt-2 font-medium">{job.company}</p>
              {job.postedBy?.companyWebsite && (
                <a
                  href={job.postedBy.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline"
                >
                  Visit website
                </a>
              )}
            </div>

            {similarJobs.length > 0 && (
              <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white">Similar jobs</h3>
                <ul className="mt-4 space-y-3">
                  {similarJobs.map((j) => (
                    <li key={j._id}>
                      <Link
                        to={`/jobs/${j._id}`}
                        className="text-primary hover:underline font-medium"
                      >
                        {j.title}
                      </Link>
                      <p className="text-sm text-gray-500">{j.company}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={applyModalOpen} onClose={() => setApplyModalOpen(false)} title="Apply for this job">
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Cover letter (optional)
            </label>
            <textarea
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2"
              placeholder="Introduce yourself and why you're a good fit..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Resume {user?.resume ? '(optional – we’ll use your profile resume if not uploaded)' : '(required)'}
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-gray-500 file:mr-2 file:py-2 file:px-4 file:rounded file:border-0 file:bg-primary file:text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setApplyModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={applying || (!user?.resume && !resumeFile)}
              className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {applying ? 'Submitting...' : 'Submit application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
