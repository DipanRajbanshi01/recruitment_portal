import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatDate';

const typeColors = {
  'full-time': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  'part-time': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  remote: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  contract: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  internship: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
};

export default function JobCard({ job, savedIds = [], onSave, showApply, applied }) {
  const saved = savedIds.some((id) => id === job._id);
  const salaryStr =
    job.salary?.min != null || job.salary?.max != null
      ? `${job.salary?.min != null ? `$${job.salary.min.toLocaleString()}` : '—'} - ${job.salary?.max != null ? `$${job.salary.max.toLocaleString()}` : '—'}`
      : null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          {job.companyLogo ? (
            <img
              src={job.companyLogo}
              alt=""
              className="w-14 h-14 rounded-lg object-cover"
            />
          ) : (
            <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
              {job.company?.charAt(0)?.toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                to={`/jobs/${job._id}`}
                className="font-semibold text-gray-900 dark:text-white hover:text-primary line-clamp-1"
              >
                {job.title}
              </Link>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{job.company}</p>
            </div>
            {onSave && (
              <button
                type="button"
                onClick={() => onSave(job._id)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
                title={saved ? 'Unsave' : 'Save'}
              >
                <svg
                  className={`w-5 h-5 ${saved ? 'fill-red-500 text-red-500' : ''}`}
                  fill={saved ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {job.location && (
              <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {job.location}
              </span>
            )}
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[job.type] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
            >
              {job.type?.replace('-', ' ')}
            </span>
          </div>
          {salaryStr && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{salaryStr}</p>
          )}
          {job.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {job.skills.slice(0, 3).map((s) => (
                <span
                  key={s}
                  className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Posted {formatDate(job.createdAt)}
          </p>
          {showApply && (
            <div className="mt-3 flex items-center gap-2">
              <Link
                to={`/jobs/${job._id}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                {applied ? 'View application' : 'View & Apply'}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
