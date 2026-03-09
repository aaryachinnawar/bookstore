import http from './http'

export const adminApi = {
  getUsers: () => http.get('/admin/users'),
  setUserStatus: (id, isActive) => http.put(`/admin/users/${id}/status`, { isActive }),
}
