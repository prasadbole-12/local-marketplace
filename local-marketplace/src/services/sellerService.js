import api from './api';

export const sellerService = {
  async getDashboardStats() {
    const { data } = await api.get('/seller/dashboard');
    return data.data;
  },
  async getMyProducts() {
    const { data } = await api.get('/seller/products');
    return data.data;
  },
  async getMyCustomers() {
    const { data } = await api.get('/seller/customers');
    return data.data;
  },
};

export default sellerService;
