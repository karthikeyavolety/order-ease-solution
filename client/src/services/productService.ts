import api from './api';

export const productService = {
  getAllProducts: (filters?: any) => api.get('/products', { params: filters }),
  
  getProductById: (id: string) => api.get(`/products/${id}`),
  
  createProduct: (data: any) => api.post('/products', data),
  
  updateProduct: (id: string, data: any) => api.put(`/products/${id}`, data),
  
  deleteProduct: (id: string) => api.delete(`/products/${id}`),
  
  getCategories: () => api.get('/products/categories')
};
