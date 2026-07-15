import api from './api';

export const cartService = {
  async getCart() {
    const { data } = await api.get('/cart');
    return data.data;
  },
  async addToCart(productId, quantity = 1) {
    const { data } = await api.post('/cart/add', { productId, quantity });
    return data.data;
  },
  async updateQuantity(productId, quantity) {
    const { data } = await api.put(`/cart/item/${productId}`, { quantity });
    return data.data;
  },
  async removeFromCart(productId) {
    const { data } = await api.delete(`/cart/item/${productId}`);
    return data.data;
  },
  async clearCart() {
    const { data } = await api.delete('/cart/clear');
    return data;
  },
  async applyCoupon(code) {
    const { data } = await api.post('/cart/coupon', { code });
    return data.data;
  },
};

export default cartService;
