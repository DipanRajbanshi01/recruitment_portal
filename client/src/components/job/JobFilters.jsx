import { JOB_TYPES, EXPERIENCE_LEVELS } from '../../utils/constants';

export default function JobFilters({ filters, onChange, onApply }) {
  const { search, location, type, experience, skills, sort } = filters;

  const handleChange = (key, value) => {
    onChange({ [key]: value });
  };

  const toggleType = (v) => {
    const arr = Array.isArray(type) ? [...type] : type ? [type] : [];
    const idx = arr.indexOf(v);
    if (idx === -1) arr.push(v);
    else arr.splice(idx, 1);
    handleChange('type', arr);
  };

  return (
    <div className="space-y-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
      <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Location
        </label>
        <input
          type="text"
          value={location || ''}
          onChange={(e) => handleChange('location', e.target.value)}
          placeholder="City or remote"
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Job Type
        </label>
        <div className="space-y-1.5">
          {JOB_TYPES.map((t) => (
            <label key={t.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Array.isArray(type) ? type.includes(t.value) : type === t.value}
                onChange={() => toggleType(t.value)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">{t.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Experience
        </label>
        <select
          value={experience || ''}
          onChange={(e) => handleChange('experience', e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm"
        >
          <option value="">Any</option>
          {EXPERIENCE_LEVELS.map((e) => (
            <option key={e.value} value={e.value}>
              {e.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Skills (comma-separated)
        </label>
        <input
          type="text"
          value={skills || ''}
          onChange={(e) => handleChange('skills', e.target.value)}
          placeholder="e.g. React, Node"
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Sort by
        </label>
        <select
          value={sort || '-createdAt'}
          onChange={(e) => handleChange('sort', e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm"
        >
          <option value="-createdAt">Newest</option>
          <option value="-salary.max">Salary (high)</option>
          <option value="salary.max">Salary (low)</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>

      {onApply && (
        <button
          type="button"
          onClick={onApply}
          className="w-full bg-primary text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          Apply filters
        </button>
      )}
    </div>
  );
}
