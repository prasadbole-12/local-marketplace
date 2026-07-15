import api from './api';

export const journeyService = {
  async getJourney(productId) {
    const { data } = await api.get(`/journey/${productId}`);
    return data.data;
  },
  async addStep(productId, formData) {
    const { data } = await api.post(`/journey/${productId}/steps`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  async updateStep(productId, stepId, payload) {
    const { data } = await api.put(`/journey/${productId}/steps/${stepId}`, payload);
    return data.data;
  },
  async deleteStep(productId, stepId) {
    const { data } = await api.delete(`/journey/${productId}/steps/${stepId}`);
    return data.data;
  },
};

export default journeyService;
