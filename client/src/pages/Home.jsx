import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getJobs } from '../api/jobApi';
import JobCard from '../components/job/JobCard';
import { JobCardSkeleton } from '../components/common/Skeleton';

export default function Home() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ jobs: 0, companies: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const [jobsRes] = await Promise.all([
          getJobs({ limit: 6, sort: '-createdAt' }),
        ]);
        if (cancelled) return;
        setJobs(jobsRes.data.jobs || []);
        setStats({
          jobs: jobsRes.data.pagination?.total ?? 0,
          companies: new Set((jobsRes.data.jobs || []).map((j) => j.company)).size,
        });
      } catch {
        if (!cancelled) setJobs([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => { cancelled = true; };
  }, []);

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-white to-accent/10 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white animate-fade-in">
            Find Your Dream Job
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Connect with top employers and discover opportunities that match your skills.
          </p>
          <form onSubmit={handleSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Job title or keyword"
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="sm:w-40 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3"
            />
            <button
              type="submit"
              className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="py-12 px-4 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
            <div className="text-center p-6 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <p className="text-3xl font-bold text-primary">{stats.jobs}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Active Jobs</p>
            </div>
            <div className="text-center p-6 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <p className="text-3xl font-bold text-primary">{stats.companies}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Companies</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 flex-1">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Featured Jobs</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Latest opportunities</p>
          {loading ? (
            <div className="mt-6 grid gap-4">
              {[1, 2, 3].map((i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="mt-6 grid gap-4">
              {jobs.slice(0, 6).map((job) => (
                <JobCard key={job._id} job={job} showApply />
              ))}
            </div>
          )}
          <div className="mt-8 text-center">
            <Link
              to="/jobs"
              className="inline-flex items-center text-primary font-medium hover:underline"
            >
              View all jobs
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white">How it works</h2>
          <div className="mt-10 grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-lg mx-auto">1</div>
              <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">Create your profile</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Register as a job seeker and add your resume and skills.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-lg mx-auto">2</div>
              <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">Search & apply</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Browse jobs, save favorites, and apply with one click.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-lg mx-auto">3</div>
              <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">Get hired</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Track your applications and hear back from employers.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 bg-primary text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold">Ready to get started?</h2>
          <p className="mt-2 opacity-90">Create a free account and start applying today.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center px-6 py-3 rounded-lg bg-white text-primary font-medium hover:bg-gray-100"
            >
              Register as Job Seeker
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center px-6 py-3 rounded-lg border-2 border-white font-medium hover:bg-white/10"
            >
              Register as Employer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
