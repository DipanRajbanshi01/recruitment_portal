import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="text-xl font-bold text-primary">
              RecruitHub
            </Link>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 max-w-md">
              Connecting talented job seekers with top employers. Find your dream job or the perfect candidate.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider">
              For Job Seekers
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link to="/jobs" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary">
                  Browse Jobs
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider">
              For Employers
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link to="/register" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary">
                  Post a Job
                </Link>
              </li>
              <li>
                <Link to="/jobs" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary">
                  Find Talent
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 text-center text-sm text-gray-500 dark:text-gray-400">
          &copy; {new Date().getFullYear()} RecruitHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
