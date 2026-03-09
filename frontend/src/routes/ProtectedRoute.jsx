import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Never check localStorage — token is HttpOnly and invisible to JavaScript.
// Authentication is determined by whether /auth/me returned a user on mount.
export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, isLoading, user } = useAuth()

  // Always show loading until /auth/me has resolved — never flash protected content
  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Role-based guard: if roles specified, check user has one of them
  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return children
}
