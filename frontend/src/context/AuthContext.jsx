import { createContext, useContext, useState, useEffect } from 'react'
import { authApi } from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)      // { id, fullName, email, role }
  const [isLoading, setIsLoading] = useState(true)

  // On every page load/refresh — call /auth/me to rehydrate state from the HttpOnly cookie
  // We NEVER read the token from localStorage — it is invisible to JavaScript
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Add timeout to prevent hanging if backend is not available
        const res = await Promise.race([
          authApi.me(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 3000)
          )
        ])
        setUser(res.data)
      } catch (error) {
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }
    
    checkAuth()
  }, [])

  const login = async (credentials) => {
    await authApi.login(credentials)
    const meRes = await authApi.me()
    setUser(meRes.data)
    return meRes.data
  }

  const logout = async () => {
    await authApi.logout()
    setUser(null)
  }

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isSeller: user?.role === 'SELLER',
    isCustomer: user?.role === 'CUSTOMER',
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
