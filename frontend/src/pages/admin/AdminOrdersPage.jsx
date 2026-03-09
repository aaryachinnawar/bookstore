import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '../../api/orderApi'
import { useAuth } from '../../context/AuthContext'

const STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']
const STATUS_COLORS = { PENDING: '#d97706', CONFIRMED: '#4f46e5', SHIPPED: '#0891b2', DELIVERED: '#16a34a', CANCELLED: '#dc2626' }

export default function AdminOrdersPage() {
  const { logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    orderApi.getAllOrders().then(r => setOrders(r.data)).finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id, status) => {
    try {
      const res = await orderApi.updateStatus(id, status)
      setOrders(prev => prev.map(o => o.id === id ? res.data : o))
      setMsg(`Order #${id} updated to ${status}`)
    } catch (err) { setMsg(err?.response?.data?.message || 'Error') }
    setTimeout(() => setMsg(''), 2000)
  }

  return (
    <div className="portal-page">
      <nav className="books-nav">
        <span className="books-logo">Admin Panel</span>
        <div className="books-nav-links">
          <Link to="/admin" className="books-nav-link">Dashboard</Link>
          <Link to="/admin/users" className="books-nav-link">Users</Link>
          <Link to="/admin/books" className="books-nav-link">Books</Link>
          <button onClick={logout} className="books-nav-logout">Logout</button>
        </div>
      </nav>

      {msg && <div className="books-toast">{msg}</div>}

      <div className="portal-wrap">
        <div className="portal-header">
          <h2>All Orders ({orders.length})</h2>
        </div>

        {loading ? <p className="books-loading">Loading...</p> : (
          <div className="portal-table-wrap">
          <table className="portal-table">
            <thead><tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td><strong>#{order.id}</strong></td>
                  <td>{order.customerName}</td>
                  <td>{order.items.length} item(s)</td>
                  <td><strong className="order-total">${order.totalAmount?.toFixed(2)}</strong></td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className="order-status-badge" style={{ background: STATUS_COLORS[order.status] }}>{order.status}</span>
                  </td>
                  <td>
                    <select value={order.status} onChange={e => updateStatus(order.id, e.target.value)} className="portal-select">
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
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
