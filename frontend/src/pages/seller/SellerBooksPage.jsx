import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { bookApi } from '../../api/bookApi'
import { useAuth } from '../../context/AuthContext'

export default function SellerBooksPage() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    bookApi.getMyBooks().then(r => setBooks(r.data)).finally(() => setLoading(false))
  }, [])

  const deactivate = async (id) => {
    if (!confirm('Deactivate this book?')) return
    try {
      await bookApi.deactivate(id)
      setBooks(prev => prev.filter(b => b.id !== id))
      setMsg('Book deactivated')
    } catch (err) { setMsg(err?.response?.data?.message || 'Error') }
    setTimeout(() => setMsg(''), 2000)
  }

  return (
    <div className="portal-page">
      <nav className="books-nav">
        <span className="books-logo">Seller Portal</span>
        <div className="books-nav-links">
          <Link to="/seller" className="books-nav-link">Dashboard</Link>
          <Link to="/seller/orders" className="books-nav-link">My Orders</Link>
          <button onClick={logout} className="books-nav-logout">Logout</button>
        </div>
      </nav>

      {msg && <div className="books-toast">{msg}</div>}

      <div className="portal-wrap">
        <div className="portal-header">
          <h2>My Books</h2>
          <Link to="/seller/books/new" className="books-primary-btn" style={{ width: 'auto' }}>+ Add New Book</Link>
        </div>

        {loading ? <p className="books-loading">Loading...</p> : (
          <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Title</th><th>Author</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map(book => (
                <tr key={book.id}>
                  <td><strong>{book.title}</strong></td>
                  <td>{book.author}</td>
                  <td>{book.category}</td>
                  <td>${book.price?.toFixed(2)}</td>
                  <td style={{ color: book.stockQuantity < 5 ? '#9f2c2c' : 'inherit', fontWeight: book.stockQuantity < 5 ? '700' : '500' }}>{book.stockQuantity}</td>
                  <td>⭐ {book.averageRating?.toFixed(1)}</td>
                  <td>
                    <Link to={`/seller/books/${book.id}/edit`} className="portal-link-btn" style={{ marginRight: '0.6rem' }}>Edit</Link>
                    <button onClick={() => deactivate(book.id)} className="portal-danger">Deactivate</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
        {books.length === 0 && !loading && <p className="books-empty">No books yet. Add your first book!</p>}
      </div>
    </div>
  )
}
