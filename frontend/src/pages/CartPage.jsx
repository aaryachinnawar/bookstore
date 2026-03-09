import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { cartApi } from '../api/cartApi'
import { orderApi } from '../api/orderApi'

export default function CartPage() {
  const navigate = useNavigate()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [placing, setPlacing] = useState(false)

  useEffect(() => {
    cartApi.get().then(r => setCart(r.data)).finally(() => setLoading(false))
  }, [])

  const updateQty = async (itemId, quantity) => {
    if (quantity < 1) { removeItem(itemId); return }
    try {
      const res = await cartApi.updateItem(itemId, { bookId: 0, quantity })
      setCart(res.data)
    } catch (err) { setMsg(err?.response?.data?.message || 'Update failed') }
  }

  const removeItem = async (itemId) => {
    try {
      const res = await cartApi.removeItem(itemId)
      setCart(res.data)
    } catch { setMsg('Could not remove item') }
  }

  const placeOrder = async () => {
    setPlacing(true)
    setMsg('')
    try {
      await orderApi.place()
      navigate('/orders')
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Order failed')
    } finally { setPlacing(false) }
  }

  if (loading) return <p className="books-loading">Loading cart...</p>

  return (
    <div className="cart-page">
      <nav className="books-nav">
        <Link to="/" className="books-nav-link">← Continue Shopping</Link>
        <h2 className="books-nav-title">Your Cart</h2>
      </nav>

      {msg && <p className="books-inline-alert">{msg}</p>}

      {!cart || cart.items.length === 0 ? (
        <div className="books-empty-wrap">
          <p>Your cart is empty.</p>
          <Link to="/" className="books-secondary-btn">Browse Books</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map(item => (
              <article key={item.id} className="cart-item">
                <div className="cart-item-head">
                  <strong>{item.bookTitle}</strong>
                  <span className="cart-item-price">${item.priceAtTime?.toFixed(2)} each</span>
                </div>
                <div className="cart-item-row">
                  <button onClick={() => updateQty(item.id, item.quantity - 1)} className="cart-qty-btn">−</button>
                  <span style={{ minWidth: '2rem', textAlign: 'center' }}>{item.quantity}</span>
                  <button onClick={() => updateQty(item.id, item.quantity + 1)} className="cart-qty-btn">+</button>
                  <span className="cart-subtotal">= ${item.subtotal?.toFixed(2)}</span>
                  <button onClick={() => removeItem(item.id)} className="cart-remove-btn">Remove</button>
                </div>
              </article>
            ))}
          </div>
          <aside className="cart-summary">
            <h3>Order Summary</h3>
            <div className="cart-summary-row">
              <span>Items ({cart.items.length})</span>
              <strong>${cart.totalAmount?.toFixed(2)}</strong>
            </div>
            <p className="cart-note">Payment is simulated on order placement.</p>
            <button onClick={placeOrder} disabled={placing} className="books-primary-btn">
              {placing ? 'Placing order...' : `Place Order — $${cart.totalAmount?.toFixed(2)}`}
            </button>
          </aside>
        </div>
      )}
    </div>
  )
}
