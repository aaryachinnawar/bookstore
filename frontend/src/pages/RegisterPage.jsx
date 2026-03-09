import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authApi } from '../api/authApi'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'CUSTOMER' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.register(form)
      navigate('/login')
    } catch (err) {
      const data = err?.response?.data
      if (data?.errors) {
        setError(Object.values(data.errors).join(', '))
      } else {
        setError(data?.message || 'Registration failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <aside className="auth-showcase" aria-hidden="true">
          <p className="auth-kicker">Join The Community</p>
          <h1 className="auth-heading">Create your bookstore identity.</h1>
          <p className="auth-copy">
            Register as a reader or seller and step into a storefront built for discovering great books.
          </p>
          <span className="auth-bookmark">From first chapter to final checkout</span>
        </aside>

        <section className="auth-form-side">
          <div className="auth-title-row">
            <h2 className="auth-title">Create Account</h2>
            <p className="auth-subtitle">Tell us a little about yourself to get started.</p>
          </div>

          {error && <p className="auth-alert">{error}</p>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
            <label>Full Name</label>
              <input
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>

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
            <label>Password (min 8 characters)</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
              />
            </div>

            <div className="auth-field">
            <label>I want to</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="CUSTOMER">Buy Books (Customer)</option>
                <option value="SELLER">Sell Books (Seller)</option>
              </select>
            </div>

            <button type="submit" disabled={loading} className="auth-button">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-alt">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </section>
      </div>
    </div>
  )
}
