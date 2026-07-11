import api from './api';

export const orderService = {
  createOrder: (shippingAddress: any) => api.post('/orders', { shippingAddress }),
  
  getOrders: () => api.get('/orders'),
  
  getOrderById: (id: string) => api.get(`/orders/${id}`),
  
  updateOrderStatus: (id: string, data: any) => api.put(`/orders/${id}`, data),
  
  getAllOrders: () => api.get('/orders/admin/all')
};
