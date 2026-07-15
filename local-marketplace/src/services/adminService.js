import api from './api';

export const adminService = {
  async getPlatformStats() {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },
  async getSellers() {
    const { data } = await api.get('/admin/sellers');
    return data.data;
  },
  async getBuyers() {
    const { data } = await api.get('/admin/buyers');
    return data.data;
  },
  async approveSeller(id) {
    const { data } = await api.put(`/admin/sellers/${id}/approve`);
    return data.data;
  },
  async toggleBlockUser(id) {
    const { data } = await api.put(`/admin/users/${id}/block`);
    return data.data;
  },
  async getAllProducts() {
    const { data } = await api.get('/admin/products');
    return data.data;
  },
  async getAllOrders() {
    const { data } = await api.get('/admin/orders');
    return data.data;
  },
  async getAllReviews() {
    const { data } = await api.get('/admin/reviews');
    return data.data;
  },
};

export default adminService;
