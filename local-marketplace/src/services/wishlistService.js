import api from './api';

export const wishlistService = {
  async getWishlist() {
    const { data } = await api.get('/wishlist');
    return data.data;
  },
  async toggleWishlist(productId) {
    const { data } = await api.post(`/wishlist/${productId}/toggle`);
    return data.data;
  },
};

export default wishlistService;
