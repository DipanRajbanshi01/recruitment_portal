import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob, updateJob } from '../../api/jobApi';
import { JOB_TYPES, EXPERIENCE_LEVELS } from '../../utils/constants';
import toast from 'react-hot-toast';

export default function PostJob({ editId, initialJob }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: initialJob?.title || '',
    description: initialJob?.description || '',
    requirements: initialJob?.requirements?.length ? initialJob.requirements : [''],
    responsibilities: initialJob?.responsibilities?.length ? initialJob.responsibilities : [''],
    location: initialJob?.location || '',
    type: initialJob?.type || 'full-time',
    experience: initialJob?.experience || 'mid',
    salaryMin: initialJob?.salary?.min ?? '',
    salaryMax: initialJob?.salary?.max ?? '',
    skills: initialJob?.skills?.length ? initialJob.skills.join(', ') : '',
    deadline: initialJob?.deadline ? initialJob.deadline.slice(0, 10) : '',
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateList = (key, idx, value) => {
    const arr = [...form[key]];
    arr[idx] = value;
    handleChange(key, arr);
  };

  const addItem = (key) => {
    handleChange(key, [...form[key], '']);
  };

  const removeItem = (key, idx) => {
    handleChange(key, form[key].filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        requirements: form.requirements.filter(Boolean),
        responsibilities: form.responsibilities.filter(Boolean),
        location: form.location,
        type: form.type,
        experience: form.experience,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        deadline: form.deadline || undefined,
        salary: {
          min: form.salaryMin ? Number(form.salaryMin) : null,
          max: form.salaryMax ? Number(form.salaryMax) : null,
          currency: 'USD',
        },
      };
      if (editId) {
        await updateJob(editId, payload);
        toast.success('Job updated');
      } else {
        await createJob(payload);
        toast.success('Job posted');
      }
      navigate('/employer/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {editId ? 'Edit job' : 'Post a job'}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          {editId ? 'Update the job details below.' : 'Fill in the details to publish your job.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
            />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              required
              rows={6}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
            />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Responsibilities</label>
            {form.responsibilities.map((r, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input
                  value={r}
                  onChange={(e) => updateList('responsibilities', i, e.target.value)}
                  className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  placeholder="Responsibility"
                />
                <button type="button" onClick={() => removeItem('responsibilities', i)} className="text-red-600">
                  ×
                </button>
              </div>
            ))}
            <button type="button" onClick={() => addItem('responsibilities')} className="text-sm text-primary hover:underline">
              + Add
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Requirements</label>
            {form.requirements.map((r, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input
                  value={r}
                  onChange={(e) => updateList('requirements', i, e.target.value)}
                  className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  placeholder="Requirement"
                />
                <button type="button" onClick={() => removeItem('requirements', i)} className="text-red-600">
                  ×
                </button>
              </div>
            ))}
            <button type="button" onClick={() => addItem('requirements')} className="text-sm text-primary hover:underline">
              + Add
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job type</label>
              <select
                value={form.type}
                onChange={(e) => handleChange('type', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              >
                {JOB_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience</label>
              <select
                value={form.experience}
                onChange={(e) => handleChange('experience', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              >
                {EXPERIENCE_LEVELS.map((e) => (
                  <option key={e.value} value={e.value}>{e.label}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => handleChange('location', e.target.value)}
                placeholder="e.g. Remote, New York"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Salary min ($)</label>
              <input
                type="number"
                value={form.salaryMin}
                onChange={(e) => handleChange('salaryMin', e.target.value)}
                min={0}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Salary max ($)</label>
              <input
                type="number"
                value={form.salaryMax}
                onChange={(e) => handleChange('salaryMax', e.target.value)}
                min={0}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Skills (comma-separated)</label>
              <input
                type="text"
                value={form.skills}
                onChange={(e) => handleChange('skills', e.target.value)}
                placeholder="React, Node.js, MongoDB"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => handleChange('deadline', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : editId ? 'Update job' : 'Post job'}
          </button>
        </form>
      </div>
    </div>
  );
}
