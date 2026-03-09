import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { orderApi } from '../api/orderApi'

const STATUS_COLORS = { PENDING: '#d97706', CONFIRMED: '#4f46e5', SHIPPED: '#0891b2', DELIVERED: '#16a34a', CANCELLED: '#dc2626' }

export default function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderApi.getMyOrderById(id).then(r => setOrder(r.data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="books-loading">Loading...</p>
  if (!order) return <p className="books-empty">Order not found.</p>

  return (
    <div className="order-detail-page">
      <nav className="books-nav">
        <Link to="/orders" className="books-nav-link">← My Orders</Link>
        <h2 className="books-nav-title">Order #{order.id}</h2>
      </nav>

      <div className="order-detail-wrap">
        <div className="order-detail-status">
          <div className="order-status-row">
          <span>Status: </span>
            <span className="order-status-badge" style={{ background: STATUS_COLORS[order.status] }}>{order.status}</span>
            <span className="order-muted">{new Date(order.createdAt).toLocaleString()}</span>
          </div>
        </div>

        <div className="order-items-list">
          {order.items.map(item => (
          <article key={item.id} className="order-item">
            <div>
              <strong>{item.bookTitle}</strong>
              <p className="order-muted" style={{ margin: '0.25rem 0' }}>Qty: {item.quantity} × ${item.priceAtTime?.toFixed(2)}</p>
            </div>
            <strong className="order-total">${item.subtotal?.toFixed(2)}</strong>
          </article>
        ))}
        </div>

        <div className="order-detail-total">
          <span>Total</span>
          <strong className="order-total" style={{ fontSize: '1.25rem' }}>${order.totalAmount?.toFixed(2)}</strong>
        </div>
      </div>
    </div>
  )
}
