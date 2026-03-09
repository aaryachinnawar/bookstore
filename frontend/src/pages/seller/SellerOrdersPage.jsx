import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '../../api/orderApi'
import { useAuth } from '../../context/AuthContext'

const STATUS_COLORS = { PENDING: '#d97706', CONFIRMED: '#4f46e5', SHIPPED: '#0891b2', DELIVERED: '#16a34a', CANCELLED: '#dc2626' }

export default function SellerOrdersPage() {
  const { logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderApi.getSellerOrders().then(r => setOrders(r.data)).finally(() => setLoading(false))
  }, [])

  return (
    <div className="portal-page">
      <nav className="books-nav">
        <span className="books-logo">Seller Portal</span>
        <div className="books-nav-links">
          <Link to="/seller/books" className="books-nav-link">My Books</Link>
          <button onClick={logout} className="books-nav-logout">Logout</button>
        </div>
      </nav>

      <div className="portal-wrap" style={{ maxWidth: '980px', margin: '0 auto' }}>
        <h2>Orders Containing My Books</h2>
        {loading ? <p className="books-loading">Loading...</p> : orders.length === 0 ? <p className="books-empty">No orders yet.</p> : (
          <div className="orders-list">{orders.map(order => (
            <article key={order.id} className="order-card">
              <div className="order-card-head">
                <strong>Order #{order.id}</strong>
                <span className="order-status-badge" style={{ background: STATUS_COLORS[order.status] }}>{order.status}</span>
                <span className="order-muted">{new Date(order.createdAt).toLocaleDateString()}</span>
                <span>Customer: {order.customerName}</span>
              </div>
              <div className="order-items-list" style={{ marginTop: 0 }}>
                {order.items.map(item => (
                <div key={item.id} className="order-item" style={{ borderTop: '1px dashed rgba(31, 35, 40, 0.2)' }}>
                  <span>{item.bookTitle}</span>
                  <span>Qty: {item.quantity}</span>
                  <span>${item.subtotal?.toFixed(2)}</span>
                </div>
              ))}
              </div>
              <div className="order-card-foot"><strong className="order-total">Total: ${order.totalAmount?.toFixed(2)}</strong></div>
            </article>
          ))}</div>
        )}
      </div>
    </div>
  )
}
