import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form)
      if (user.role === 'ADMIN') navigate('/admin')
      else if (user.role === 'SELLER') navigate('/seller')
      else navigate('/')
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <aside className="auth-showcase" aria-hidden="true">
          <p className="auth-kicker">Digital Reading Room</p>
          <h1 className="auth-heading">Welcome back to your bookstore.</h1>
          <p className="auth-copy">
            Sign in to manage your shelf, track purchases, and continue where you left off.
          </p>
          <span className="auth-bookmark">Curated stories, one login away</span>
        </aside>

        <section className="auth-form-side">
          <div className="auth-title-row">
            <h2 className="auth-title">Bookstore Login</h2>
            <p className="auth-subtitle">Use your email and password to access your dashboard.</p>
          </div>

          {error && <p className="auth-alert">{error}</p>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

            <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
            </div>

            <button type="submit" disabled={loading} className="auth-button">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="auth-alt">
            Don&apos;t have an account? <Link to="/register">Register</Link>
          </p>
        </section>
      </div>
    </div>
  )
}
