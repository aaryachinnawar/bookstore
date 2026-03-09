import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { bookApi } from '../api/bookApi'
import { cartApi } from '../api/cartApi'
import { bookshelfApi } from '../api/bookshelfApi'
import { reviewApi } from '../api/reviewApi'
import { useAuth } from '../context/AuthContext'

export default function BookDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, isCustomer } = useAuth()
  const [book, setBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [msg, setMsg] = useState('')
  const [review, setReview] = useState({ rating: 5, comment: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([bookApi.getById(id), reviewApi.getByBook(id)])
      .then(([bookRes, reviewRes]) => {
        setBook(bookRes.data)
        setReviews(reviewRes.data)
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [id])

  const addToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    try {
      await cartApi.addItem({ bookId: book.id, quantity: 1 })
      setMsg('✅ Added to cart!')
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Could not add to cart')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  const addToShelf = async (status) => {
    if (!isAuthenticated) { navigate('/login'); return }
    try {
      await bookshelfApi.addItem({ bookId: book.id, status, progressPercent: 0 })
      setMsg(`✅ Added to bookshelf as "${status.replace('_', ' ')}"`)
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Could not add to shelf')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  const submitReview = async (e) => {
    e.preventDefault()
    try {
      const res = await reviewApi.submit({ bookId: book.id, ...review })
      setReviews(prev => [res.data, ...prev])
      setMsg('✅ Review submitted!')
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Could not submit review')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  if (loading) return <p className="books-loading">Loading...</p>
  if (!book) return null

  return (
    <div className="book-detail-page">
      <nav className="books-nav">
        <Link to="/" className="books-nav-link book-detail-back">← Back to Books</Link>
      </nav>
      {msg && <div className="books-toast">{msg}</div>}

      <main className="book-detail-main">
        <div className="book-detail-cover-card">
          {book.coverImageUrl
            ? <img src={book.coverImageUrl} alt={book.title} className="book-detail-cover" />
            : <div className="book-detail-cover-fallback"><span>📖</span></div>}
        </div>
        <section className="book-detail-info">
          <h1 className="book-detail-title">{book.title}</h1>
          <p className="book-detail-author">by {book.author}</p>
          <div className="book-detail-meta">
            <span className="books-category">{book.category}</span>
            <span>⭐ {book.averageRating?.toFixed(1) || '—'} ({reviews.length} reviews)</span>
          </div>
          <p className="book-detail-price">${book.price?.toFixed(2)}</p>
          <p className={`book-detail-stock ${book.stockQuantity < 5 ? 'low' : ''}`}>
            {book.stockQuantity === 0 ? '❌ Out of stock' : book.stockQuantity < 5
              ? `⚠ Only ${book.stockQuantity} left in stock`
              : `✅ In stock (${book.stockQuantity})`}
          </p>
          <p className="book-detail-description">{book.description}</p>

          {isCustomer && (
            <div className="book-detail-actions">
              <button onClick={addToCart} disabled={book.stockQuantity === 0} className="book-detail-primary">
                🛒 Add to Cart
              </button>
              <div className="book-detail-secondary-row">
                <button onClick={() => addToShelf('WISHLIST')} className="book-detail-secondary">+ Wishlist</button>
                <button onClick={() => addToShelf('CURRENTLY_READING')} className="book-detail-secondary">📖 Currently Reading</button>
              </div>
            </div>
          )}
        </section>
      </main>

      <section className="book-detail-reviews">
        <h2>Customer Reviews</h2>
        {isCustomer && (
          <form onSubmit={submitReview} className="book-detail-review-form">
            <h3>Write a Review</h3>
            <label>Rating: </label>
            <select value={review.rating} onChange={e => setReview({ ...review, rating: +e.target.value })}>
              {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ⭐</option>)}
            </select>
            <textarea
              value={review.comment}
              onChange={e => setReview({ ...review, comment: e.target.value })}
              placeholder="Write your review..."
              style={{ height: '96px', resize: 'vertical' }}
            />
            <button type="submit" className="book-review-submit">Submit Review</button>
          </form>
        )}
        {reviews.length === 0 ? <p className="books-empty">No reviews yet. Be the first!</p> : reviews.map(r => (
          <article key={r.id} className="book-detail-review-item">
            <div className="book-detail-review-head">
              <strong>{r.customerName}</strong>
              <span>{'⭐'.repeat(r.rating)}</span>
            </div>
            <p>{r.comment}</p>
            <small className="book-detail-review-date">{new Date(r.createdAt).toLocaleDateString()}</small>
          </article>
        ))}
      </section>
    </div>
  )
}
