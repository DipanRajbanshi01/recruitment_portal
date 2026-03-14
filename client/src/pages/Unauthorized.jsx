import { Link } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-amber-500">403</h1>
        <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">Access denied</h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          You don't have permission to view this page.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block px-6 py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-blue-700"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
