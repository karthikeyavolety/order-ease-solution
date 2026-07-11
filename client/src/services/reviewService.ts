import api from './api';

export const reviewService = {
  createReview: (productId: string, rating: number, comment: string) =>
    api.post('/reviews', { productId, rating, comment }),
  
  getProductReviews: (productId: string) => api.get(`/reviews/${productId}`)
};
