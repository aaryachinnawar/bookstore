import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/adminApi'
import { useAuth } from '../../context/AuthContext'

const ROLE_COLORS = { ADMIN: '#4f46e5', SELLER: '#0891b2', CUSTOMER: '#059669' }

export default function AdminUsersPage() {
  const { logout } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    adminApi.getUsers().then(r => setUsers(r.data)).finally(() => setLoading(false))
  }, [])

  const toggleStatus = async (id, currentStatus) => {
    try {
      const res = await adminApi.setUserStatus(id, !currentStatus)
      setUsers(prev => prev.map(u => u.id === id ? res.data : u))
      setMsg(`User ${!currentStatus ? 'activated' : 'deactivated'}`)
    } catch (err) { setMsg(err?.response?.data?.message || 'Error') }
    setTimeout(() => setMsg(''), 2000)
  }

  return (
    <div className="portal-page">
      <nav className="books-nav">
        <span className="books-logo">Admin Panel</span>
        <div className="books-nav-links">
          <Link to="/admin" className="books-nav-link">Dashboard</Link>
          <Link to="/admin/books" className="books-nav-link">Books</Link>
          <Link to="/admin/orders" className="books-nav-link">Orders</Link>
          <button onClick={logout} className="books-nav-logout">Logout</button>
        </div>
      </nav>

      {msg && <div className="books-toast">{msg}</div>}

      <div className="portal-wrap">
        <div className="portal-header">
          <h2>All Users</h2>
        </div>

        {loading ? <p className="books-loading">Loading...</p> : (
          <div className="portal-table-wrap">
          <table className="portal-table">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Action</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ opacity: u.isActive ? 1 : 0.56 }}>
                  <td>{u.id}</td>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td><span className="portal-pill" style={{ background: ROLE_COLORS[u.role] }}>{u.role}</span></td>
                  <td><span style={{ color: u.isActive ? '#165843' : '#9f2c2c', fontWeight: '700' }}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button onClick={() => toggleStatus(u.id, u.isActive)} className={u.isActive ? 'portal-danger' : 'portal-action-btn'}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  )
}
