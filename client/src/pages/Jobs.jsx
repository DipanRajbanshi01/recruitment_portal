import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { saveJob } from '../api/jobApi';
import JobFilters from '../components/job/JobFilters';
import JobList from '../components/job/JobList';
import { JobCardSkeleton } from '../components/common/Skeleton';
import toast from 'react-hot-toast';

export default function Jobs() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { jobs, pagination, filters, setFilters, fetchJobs, loading, error } = useJobs();
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const debouncedSearch = useDebounce(searchInput, 400);
  const [savedIds, setSavedIds] = useState(user?.savedJobs?.map((j) => j._id) || []);
  const [appliedIds, setAppliedIds] = useState([]);

  useEffect(() => {
    setFilters({ search: debouncedSearch });
  }, [debouncedSearch]);

  useEffect(() => {
    const page = searchParams.get('page') || 1;
    fetchJobs({
      search: debouncedSearch || undefined,
      location: filters.location || undefined,
      type: filters.type?.length ? filters.type : undefined,
      experience: filters.experience || undefined,
      skills: filters.skills || undefined,
      sort: filters.sort || undefined,
      page: Number(page),
    }).catch(() => {});
  }, [debouncedSearch, filters.location, filters.type, filters.experience, filters.skills, filters.sort, searchParams.get('page')]);

  useEffect(() => {
    if (user?.savedJobs) setSavedIds(user.savedJobs.map((j) => (typeof j === 'object' ? j._id : j)));
  }, [user?.savedJobs]);

  const handleSave = async (jobId) => {
    if (!user) {
      toast.error('Please log in to save jobs');
      return;
    }
    try {
      const { data } = await saveJob(jobId);
      setSavedIds(data.savedJobs?.map((j) => j._id) ?? (data.saved ? [...savedIds, jobId] : savedIds.filter((id) => id !== jobId)));
      toast.success(data.saved ? 'Job saved' : 'Job unsaved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    }
  };

  const handleApplyFilters = () => {
    fetchJobs({
      search: debouncedSearch || undefined,
      location: filters.location || undefined,
      type: filters.type?.length ? filters.type : undefined,
      experience: filters.experience || undefined,
      skills: filters.skills || undefined,
      sort: filters.sort || undefined,
      page: 1,
    }).catch(() => {});
  };

  const totalPages = pagination.totalPages || 1;
  const currentPage = pagination.page || 1;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Browse Jobs</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Find your next opportunity</p>

        <div className="mt-6">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title, company, or skills..."
            className="w-full max-w-xl rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-2.5"
          />
        </div>

        <div className="mt-8 flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 flex-shrink-0">
            <JobFilters
              filters={filters}
              onChange={setFilters}
              onApply={handleApplyFilters}
            />
          </aside>
          <main className="flex-1 min-w-0">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <JobCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <p className="text-red-600 dark:text-red-400">{error}</p>
            ) : (
              <>
                <JobList
                  jobs={jobs}
                  savedIds={savedIds}
                  onSave={user ? handleSave : undefined}
                  showApply
                  appliedIds={appliedIds}
                />
                {totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-center gap-2">
                    <a
                      href={`?page=${currentPage - 1}`}
                      className={`px-4 py-2 rounded-lg border ${currentPage <= 1 ? 'opacity-50 pointer-events-none' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                    >
                      Previous
                    </a>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Page {currentPage} of {totalPages}
                    </span>
                    <a
                      href={`?page=${currentPage + 1}`}
                      className={`px-4 py-2 rounded-lg border ${currentPage >= totalPages ? 'opacity-50 pointer-events-none' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                    >
                      Next
                    </a>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
