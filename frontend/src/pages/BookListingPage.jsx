import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { bookApi } from '../api/bookApi'
import { cartApi } from '../api/cartApi'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Technology', 'Biography', 'Mystery', 'Romance']

export default function BookListingPage() {
  const { isAuthenticated, isCustomer, logout } = useAuth()
  const navigate = useNavigate()
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState({ q: '', category: '', minPrice: '', maxPrice: '' })
  const [cartMsg, setCartMsg] = useState('')

  const fetchBooks = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search.q) params.q = search.q
      if (search.category) params.category = search.category
      if (search.minPrice) params.minPrice = search.minPrice
      if (search.maxPrice) params.maxPrice = search.maxPrice
      const res = await bookApi.getAll(params)
      setBooks(res.data)
    } catch {
      setBooks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBooks() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchBooks()
  }

  const handleAddToCart = async (bookId) => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (!isCustomer) { setCartMsg('Only customers can add to cart'); return }
    try {
      await cartApi.addItem({ bookId, quantity: 1 })
      setCartMsg('Added to cart!')
      setTimeout(() => setCartMsg(''), 2000)
    } catch (err) {
      setCartMsg(err?.response?.data?.message || 'Could not add to cart')
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="books-page">
      <nav className="books-nav">
        <Link to="/" className="books-logo">Bookstore</Link>
        <div className="books-nav-links">
          {isAuthenticated ? (
            <>
              <Link to="/cart" className="books-nav-link">Cart</Link>
              <Link to="/bookshelf" className="books-nav-link">My Shelf</Link>
              <Link to="/orders" className="books-nav-link">Orders</Link>
              <button onClick={handleLogout} className="books-nav-logout">Logout</button>
            </>
          ) : (
            <Link to="/login" className="books-nav-link">Login</Link>
          )}
        </div>
      </nav>

      {cartMsg && <div className="books-toast">{cartMsg}</div>}

      <section className="books-hero">
        <h1>Discover Your Next Great Read</h1>
        <p>Browse thoughtful picks from fiction to technology with filters designed for fast discovery.</p>
        <form onSubmit={handleSearch} className="books-search">
          <input
            placeholder="Search by title or author..."
            value={search.q}
            onChange={e => setSearch({ ...search, q: e.target.value })}
          />
          <select value={search.category} onChange={e => setSearch({ ...search, category: e.target.value })}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input placeholder="Min $" type="number" value={search.minPrice} onChange={e => setSearch({ ...search, minPrice: e.target.value })} />
          <input placeholder="Max $" type="number" value={search.maxPrice} onChange={e => setSearch({ ...search, maxPrice: e.target.value })} />
          <button type="submit">Search</button>
        </form>
      </section>

      {loading ? <p className="books-loading">Loading books...</p> : (
        <div className="books-grid">
          {books.length === 0 ? <p className="books-empty">No books found.</p> : books.map(book => (
            <article key={book.id} className="books-card">
              <div className="books-cover-wrap">
                {book.coverImageUrl
                  ? <img src={book.coverImageUrl} alt={book.title} className="books-cover" />
                  : <span className="books-cover-fallback">📖</span>}
              </div>
              <div className="books-card-body">
                <h3 className="books-title">
                  <Link to={`/books/${book.id}`}>{book.title}</Link>
                </h3>
                <p className="books-author">by {book.author}</p>
                <div className="books-meta">
                  <span className="books-category">{book.category}</span>
                  <span className="books-price">${book.price?.toFixed(2)}</span>
                </div>
                <div className="books-rating-row">
                  <span>⭐ {book.averageRating?.toFixed(1) || '—'}</span>
                  <span>{book.stockQuantity} in stock</span>
                </div>
                <p className={`books-stock ${book.stockQuantity < 5 ? 'low' : ''}`}>
                  {book.stockQuantity < 5 ? `⚠ Only ${book.stockQuantity} left` : `In stock: ${book.stockQuantity}`}
                </p>
                <button onClick={() => handleAddToCart(book.id)} className="books-card-btn" disabled={book.stockQuantity === 0}>
                  {book.stockQuantity === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
