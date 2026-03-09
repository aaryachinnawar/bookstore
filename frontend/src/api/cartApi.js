import http from './http'

export const cartApi = {
  get: () => http.get('/cart'),
  addItem: (data) => http.post('/cart/items', data),
  updateItem: (itemId, data) => http.put(`/cart/items/${itemId}`, data),
  removeItem: (itemId) => http.delete(`/cart/items/${itemId}`),
  clear: () => http.delete('/cart'),
}
