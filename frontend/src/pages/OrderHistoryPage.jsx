import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '../api/orderApi'

const STATUS_COLORS = { PENDING: '#d97706', CONFIRMED: '#4f46e5', SHIPPED: '#0891b2', DELIVERED: '#16a34a', CANCELLED: '#dc2626' }

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderApi.getMyOrders().then(r => setOrders(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="books-loading">Loading orders...</p>

  return (
    <div className="orders-page">
      <nav className="books-nav">
        <Link to="/" className="books-nav-link">← Home</Link>
        <h2 className="books-nav-title">My Orders</h2>
      </nav>

      <div className="orders-wrap">
        {orders.length === 0 ? (
          <div className="books-empty-wrap" style={{ margin: 0 }}>
            <p>You haven't placed any orders yet.</p>
            <Link to="/" className="books-secondary-btn">Browse Books</Link>
          </div>
        ) : <div className="orders-list">{orders.map(order => (
          <article key={order.id} className="order-card">
            <div className="order-card-head">
              <div>
                <strong>Order #{order.id}</strong>
                <span className="order-date" style={{ marginLeft: '0.6rem' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <span className="order-status-badge" style={{ background: STATUS_COLORS[order.status] }}>
                {order.status}
              </span>
            </div>
            <p className="order-muted">{order.items.length} item(s)</p>
            <div className="order-card-foot">
              <strong className="order-total">${order.totalAmount?.toFixed(2)}</strong>
              <Link to={`/orders/${order.id}`} className="books-nav-link">View Details →</Link>
            </div>
          </article>
        ))}</div>}
      </div>
    </div>
  )
}
