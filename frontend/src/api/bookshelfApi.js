import http from './http'

export const bookshelfApi = {
  get: () => http.get('/bookshelf'),
  addItem: (data) => http.post('/bookshelf/items', data),
  updateItem: (itemId, data) => http.put(`/bookshelf/items/${itemId}`, data),
  removeItem: (itemId) => http.delete(`/bookshelf/items/${itemId}`),
}
