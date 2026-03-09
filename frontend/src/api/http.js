import axios from 'axios'

const http = axios.create({
  baseURL: '/api',
  // CRITICAL: sends HttpOnly cookie automatically on every request
  // Token is NOT stored in localStorage — it lives in the HttpOnly cookie only
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Response interceptor: on 401 clear state and redirect to login
http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear any frontend auth state by dispatching a custom event
      // AuthContext listens for this to clear username/role
      window.dispatchEvent(new CustomEvent('auth:unauthorized'))
      
      const publicPaths = ['/login', '/register', '/'];
      if (!publicPaths.includes(window.location.pathname) && !window.location.pathname.startsWith('/books/')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default http
