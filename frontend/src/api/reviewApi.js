import http from './http'

export const reviewApi = {
  getByBook: (bookId) => http.get(`/reviews/book/${bookId}`),
  submit: (data) => http.post('/reviews', data),
}
