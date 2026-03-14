import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatDate';
import StatusBadge from './StatusBadge';

export default function ApplicationCard({ application, onWithdraw, onStatusChange, isEmployer }) {
  const job = application.job;
  const applicant = application.applicant;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex gap-4 min-w-0">
          {isEmployer && applicant && (
            <div className="flex-shrink-0">
              {applicant.profilePicture ? (
                <img
                  src={applicant.profilePicture}
                  alt=""
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <span className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-semibold">
                  {applicant.name?.charAt(0)?.toUpperCase()}
                </span>
              )}
            </div>
          )}
          <div className="min-w-0">
            {job && (
              <Link
                to={`/jobs/${job._id}`}
                className="font-semibold text-gray-900 dark:text-white hover:text-primary line-clamp-1"
              >
                {job.title}
              </Link>
            )}
            {isEmployer && applicant ? (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{applicant.name}</p>
            ) : job ? (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{job.company}</p>
            ) : null}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Applied {formatDate(application.createdAt)}
            </p>
            {isEmployer && applicant?.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {applicant.skills.slice(0, 4).map((s) => (
                  <span
                    key={s}
                    className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <StatusBadge status={application.status} />
          {isEmployer && (
            <select
              value={application.status}
              onChange={(e) => onStatusChange?.(application._id, e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm py-1.5 px-2"
            >
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
              <option value="accepted">Accepted</option>
            </select>
          )}
          {!isEmployer && onWithdraw && application.status === 'pending' && (
            <button
              type="button"
              onClick={() => onWithdraw(application._id)}
              className="text-sm text-red-600 hover:underline"
            >
              Withdraw
            </button>
          )}
          {isEmployer && application.resume && (
            <a
              href={application.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              Resume
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
