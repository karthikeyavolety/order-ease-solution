import api from './api';

export const userService = {
  getAllUsers: (page?: number, limit?: number) =>
    api.get('/users', { params: { page, limit } }),
  
  getUserById: (id: string) => api.get(`/users/${id}`),
  
  updateUser: (id: string, data: any) => api.put(`/users/${id}`, data),
  
  deleteUser: (id: string) => api.delete(`/users/${id}`)
};
