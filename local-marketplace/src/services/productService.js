import api from './api';

export const productService = {
  async getProducts(params = {}) {
    const { data } = await api.get('/products', { params });
    return data; // { success, message, data: [...], meta: {page,total,...} }
  },
  async getProductById(id) {
    const { data } = await api.get(`/products/${id}`);
    return data.data;
  },
  async getRelatedProducts(id) {
    const { data } = await api.get(`/products/${id}/related`);
    return data.data;
  },
  async createProduct(formData) {
    const { data } = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  async updateProduct(id, formData) {
    const { data } = await api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  async deleteProduct(id) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
  async uploadVideo(id, formData) {
    const { data } = await api.post(`/products/${id}/videos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
};

export const categoryService = {
  async getCategories() {
    const { data } = await api.get('/categories');
    return data.data;
  },
  async createCategory(payload) {
    const { data } = await api.post('/categories', payload);
    return data.data;
  },
  async updateCategory(id, payload) {
    const { data } = await api.put(`/categories/${id}`, payload);
    return data.data;
  },
  async deleteCategory(id) {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
  },
};

export default productService;
