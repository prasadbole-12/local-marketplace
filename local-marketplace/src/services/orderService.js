import api from './api';

export const orderService = {
  async placeOrder(payload) {
    const { data } = await api.post('/orders', payload);
    return data.data;
  },
  async getMyOrders() {
    const { data } = await api.get('/orders/my');
    return data.data;
  },
  async getSellerOrders() {
    const { data } = await api.get('/orders/seller');
    return data.data;
  },
  async getOrderById(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data.data;
  },
  async updateOrderStatus(id, status, location) {
    const { data } = await api.put(`/orders/${id}/status`, { status, location });
    return data.data;
  },
  async cancelOrder(id, reason) {
    const { data } = await api.put(`/orders/${id}/cancel`, { reason });
    return data.data;
  },
  async trackOrder(id) {
    const { data } = await api.get(`/orders/${id}/tracking`);
    return data.data;
  },
};

export default orderService;
