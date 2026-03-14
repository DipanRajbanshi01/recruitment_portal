import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile, uploadResume, uploadAvatar } from '../../api/userApi';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    bio: '',
    location: '',
    phone: '',
    skills: [],
    experience: [],
    education: [],
  });
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        location: user.location || '',
        phone: user.phone || '',
        skills: user.skills || [],
        experience: user.experience?.length ? user.experience : [{ title: '', company: '', from: '', to: '', description: '' }],
        education: user.education?.length ? user.education : [{ degree: '', institution: '', year: '' }],
      });
    }
  }, [user]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.skills.includes(s)) {
      handleChange('skills', [...form.skills, s]);
      setSkillInput('');
    }
  };

  const removeSkill = (idx) => {
    handleChange('skills', form.skills.filter((_, i) => i !== idx));
  };

  const updateExp = (idx, field, value) => {
    const next = [...(form.experience || [])];
    next[idx] = { ...next[idx], [field]: value };
    handleChange('experience', next);
  };

  const addExp = () => {
    handleChange('experience', [...form.experience, { title: '', company: '', from: '', to: '', description: '' }]);
  };

  const removeExp = (idx) => {
    handleChange('experience', form.experience.filter((_, i) => i !== idx));
  };

  const updateEdu = (idx, field, value) => {
    const next = [...(form.education || [])];
    next[idx] = { ...next[idx], [field]: value };
    handleChange('education', next);
  };

  const addEdu = () => {
    handleChange('education', [...form.education, { degree: '', institution: '', year: '' }]);
  };

  const removeEdu = (idx) => {
    handleChange('education', form.education.filter((_, i) => i !== idx));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { data } = await uploadAvatar(file);
      updateUser(data.user);
      toast.success('Profile picture updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }
    try {
      const { data } = await uploadResume(file);
      updateUser(data.user);
      toast.success('Resume updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await updateProfile(form);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit profile</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Update your information and resume</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Profile picture</h2>
            <div className="flex items-center gap-4">
              {user.profilePicture ? (
                <img src={user.profilePicture} alt="" className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <span className="w-20 h-20 rounded-full bg-primary/20 text-primary flex items-center justify-center text-2xl font-bold">
                  {user.name?.charAt(0)?.toUpperCase()}
                </span>
              )}
              <input type="file" accept="image/*" onChange={handleAvatarChange} className="text-sm" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Personal info</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Skills</h2>
            <div className="flex flex-wrap gap-2 mb-2">
              {form.skills.map((s, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 dark:bg-gray-700 text-sm"
                >
                  {s}
                  <button type="button" onClick={() => removeSkill(i)} className="text-gray-500 hover:text-red-600">
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="Add skill"
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
              />
              <button type="button" onClick={addSkill} className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-600">
                Add
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Resume (PDF)</h2>
            {user.resume ? (
              <a href={user.resume} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">
                View current resume
              </a>
            ) : (
              <p className="text-sm text-gray-500">No resume uploaded</p>
            )}
            <input type="file" accept=".pdf" onChange={handleResumeChange} className="mt-2 text-sm" />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Experience</h2>
            {form.experience.map((exp, i) => (
              <div key={i} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 mb-4 space-y-2">
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    placeholder="Job title"
                    value={exp.title}
                    onChange={(e) => updateExp(i, 'title', e.target.value)}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                  <input
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => updateExp(i, 'company', e.target.value)}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    type="month"
                    placeholder="From"
                    value={exp.from?.slice(0, 7) || ''}
                    onChange={(e) => updateExp(i, 'from', e.target.value ? e.target.value + '-01' : '')}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                  <input
                    type="month"
                    placeholder="To"
                    value={exp.to?.slice(0, 7) || ''}
                    onChange={(e) => updateExp(i, 'to', e.target.value ? e.target.value + '-01' : '')}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                </div>
                <textarea
                  placeholder="Description"
                  value={exp.description || ''}
                  onChange={(e) => updateExp(i, 'description', e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                />
                <button type="button" onClick={() => removeExp(i)} className="text-sm text-red-600 hover:underline">
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addExp} className="text-sm text-primary hover:underline">
              + Add experience
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Education</h2>
            {form.education.map((edu, i) => (
              <div key={i} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 mb-4 space-y-2">
                <input
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) => updateEdu(i, 'degree', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                />
                <input
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => updateEdu(i, 'institution', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                />
                <input
                  placeholder="Year"
                  value={edu.year}
                  onChange={(e) => updateEdu(i, 'year', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                />
                <button type="button" onClick={() => removeEdu(i)} className="text-sm text-red-600 hover:underline">
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addEdu} className="text-sm text-primary hover:underline">
              + Add education
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
