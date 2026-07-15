import api from './api';

export const userService = {
  async updateProfile(formData) {
    const { data } = await api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  async changePassword(currentPassword, newPassword) {
    const { data } = await api.put('/users/change-password', { currentPassword, newPassword });
    return data;
  },
  async addAddress(address) {
    const { data } = await api.post('/users/addresses', address);
    return data.data;
  },
  async updateAddress(addressId, address) {
    const { data } = await api.put(`/users/addresses/${addressId}`, address);
    return data.data;
  },
  async deleteAddress(addressId) {
    const { data } = await api.delete(`/users/addresses/${addressId}`);
    return data.data;
  },
};

export const couponService = {
  async getCoupons() {
    const { data } = await api.get('/coupons');
    return data.data;
  },
  async createCoupon(payload) {
    const { data } = await api.post('/coupons', payload);
    return data.data;
  },
  async deleteCoupon(id) {
    const { data } = await api.delete(`/coupons/${id}`);
    return data;
  },
};

export default userService;
