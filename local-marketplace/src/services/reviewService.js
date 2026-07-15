import api from './api';

export const reviewService = {
  async getProductReviews(productId) {
    const { data } = await api.get(`/reviews/product/${productId}`);
    return data.data;
  },
  async createReview(productId, formData) {
    const { data } = await api.post(`/reviews/product/${productId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  async deleteReview(id) {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  },
  async likeReview(id) {
    const { data } = await api.post(`/reviews/${id}/like`);
    return data.data;
  },
  async replyToReview(id, comment) {
    const { data } = await api.post(`/reviews/${id}/reply`, { comment });
    return data.data;
  },
};

export default reviewService;
