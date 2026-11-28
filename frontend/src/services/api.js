import axios from 'axios';

export const TOKEN_KEY = 'rh_token';
export const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const hadToken = !!localStorage.getItem(TOKEN_KEY);
    const url = error.config?.url || '';
    if (status === 401 && hadToken && !url.includes('/auth/login')) {
      localStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname.startsWith('/admin') && !window.location.pathname.includes('/login')) {
        window.location.assign('/admin/login');
      }
    }
    if (status === 403 && code === 'PASSWORD_CHANGE_REQUIRED' && !window.location.pathname.includes('change-password')) {
      window.location.assign('/admin/change-password');
    }
    return Promise.reject(error);
  }
);

export const errMsg = async (e) => {
  let data = e?.response?.data;
  if (data instanceof Blob) {
    try { data = JSON.parse(await data.text()); } catch { data = null; }
  }
  return data?.message || e?.message || 'Something went wrong';
};
export const errMsgSync = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';

export default api;
