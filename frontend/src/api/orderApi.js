import http from './http'

export const orderApi = {
  place: () => http.post('/orders'),
  getMyOrders: () => http.get('/orders'),
  getMyOrderById: (id) => http.get(`/orders/${id}`),
  // Seller
  getSellerOrders: () => http.get('/seller/orders'),
  // Admin
  getAllOrders: () => http.get('/admin/orders'),
  updateStatus: (id, status) => http.put(`/admin/orders/${id}/status`, { status }),
}
