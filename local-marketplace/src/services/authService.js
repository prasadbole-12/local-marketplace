import api from './api';

const persist = (data) => {
  if (data.accessToken) localStorage.setItem('accessToken', data.accessToken);
  if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
  if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
};

const clear = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

export const authService = {
  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.data);
    return data.data;
  },

  async register(userData) {
    const { data } = await api.post('/auth/register', userData);
    persist(data.data);
    return data.data;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      clear();
    }
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    localStorage.setItem('user', JSON.stringify(data.data.user));
    return data.data.user;
  },

  async forgotPassword(email) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data.data;
  },

  async resetPassword(token, password) {
    const { data } = await api.post(`/auth/reset-password/${token}`, { password });
    persist(data.data);
    return data.data;
  },

  getStoredUser() {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },

  getAccessToken() {
    return localStorage.getItem('accessToken');
  },

  clearSession: clear,
};

export default authService;
