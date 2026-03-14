import { axiosPublic, axiosPrivate } from './axios';

const params = (p) => {
  const search = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => {
    if (v !== undefined && v !== '' && v !== null) search.set(k, v);
  });
  return search.toString();
};

export const getJobs = (query) => axiosPublic.get(`/jobs?${params(query)}`);
export const getJobById = (id) => axiosPublic.get(`/jobs/${id}`);
export const getJobByIdAuth = (id) => axiosPrivate.get(`/jobs/${id}`);
export const createJob = (data) => axiosPrivate.post('/jobs', data);
export const updateJob = (id, data) => axiosPrivate.put(`/jobs/${id}`, data);
export const deleteJob = (id) => axiosPrivate.delete(`/jobs/${id}`);
export const getEmployerJobs = () => axiosPrivate.get('/jobs/employer/myjobs');
export const saveJob = (id) => axiosPrivate.post(`/jobs/${id}/save`);
