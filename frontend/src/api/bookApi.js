import http from './http'

export const bookApi = {
  getAll: (params) => http.get('/books', { params }),
  getById: (id) => http.get(`/books/${id}`),
  // Seller
  getMyBooks: () => http.get('/seller/books'),
  create: (data) => http.post('/books', data),
  update: (id, data) => http.put(`/books/${id}`, data),
  deactivate: (id) => http.delete(`/books/${id}`),
  // Admin
  getAllAdmin: () => http.get('/admin/books'),
}
