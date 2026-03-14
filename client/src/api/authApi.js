import { axiosPublic, axiosPrivate } from './axios';

export const register = (data) => axiosPublic.post('/auth/register', data);
export const login = (data) => axiosPublic.post('/auth/login', data);
export const logout = () => axiosPublic.post('/auth/logout');
export const getMe = () => axiosPrivate.get('/auth/me');
export const refreshToken = () => axiosPublic.post('/auth/refresh');
