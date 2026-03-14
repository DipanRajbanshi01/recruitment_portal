import axiosPrivate from './axios';

export const applyToJob = (data, resumeFile) => {
  const formData = new FormData();
  formData.append('jobId', data.jobId);
  if (data.coverLetter) formData.append('coverLetter', data.coverLetter);
  if (resumeFile) formData.append('resume', resumeFile);
  return axiosPrivate.post('/applications', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const getMyApplications = (query = {}) => {
  const search = new URLSearchParams(query).toString();
  return axiosPrivate.get(`/applications/my${search ? `?${search}` : ''}`);
};

export const getApplicationsByJob = (jobId) =>
  axiosPrivate.get(`/applications/job/${jobId}`);

export const updateApplicationStatus = (id, data) =>
  axiosPrivate.put(`/applications/${id}/status`, data);

export const withdrawApplication = (id) =>
  axiosPrivate.delete(`/applications/${id}`);
