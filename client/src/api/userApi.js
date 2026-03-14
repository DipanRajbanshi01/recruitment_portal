import { axiosPublic, axiosPrivate } from './axios';

export const getPublicProfile = (id) => axiosPublic.get(`/users/profile/${id}`);
export const updateProfile = (data) => axiosPrivate.put('/users/profile', data);
export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  return axiosPrivate.post('/users/upload/resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  return axiosPrivate.post('/users/upload/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
export const getAllUsers = (query = {}) => {
  const search = new URLSearchParams(query).toString();
  return axiosPrivate.get(`/users/admin/users${search ? `?${search}` : ''}`);
};
export const deleteUser = (id) => axiosPrivate.delete(`/users/admin/users/${id}`);
export const banUser = (id) => axiosPrivate.put(`/users/admin/users/${id}/ban`);
export const unbanUser = (id) => axiosPrivate.put(`/users/admin/users/${id}/unban`);
