import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { bookApi } from '../../api/bookApi'
import { useAuth } from '../../context/AuthContext'

export default function AdminBooksPage() {
  const { logout } = useAuth()
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    bookApi.getAllAdmin().then(r => setBooks(r.data)).finally(() => setLoading(false))
  }, [])

  const deactivate = async (id) => {
    try {
      await bookApi.deactivate(id)
      setBooks(prev => prev.map(b => b.id === id ? { ...b, isActive: false } : b))
      setMsg('Book deactivated')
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
          <Link to="/admin/orders" className="books-nav-link">Orders</Link>
          <button onClick={logout} className="books-nav-logout">Logout</button>
        </div>
      </nav>

      {msg && <div className="books-toast">{msg}</div>}

      <div className="portal-wrap">
        <div className="portal-header">
          <h2>All Books ({books.length})</h2>
        </div>

        {loading ? <p className="books-loading">Loading...</p> : (
          <div className="portal-table-wrap">
          <table className="portal-table">
            <thead><tr><th>ID</th><th>Title</th><th>Author</th><th>Seller</th><th>Price</th><th>Stock</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {books.map(book => (
                <tr key={book.id} style={{ opacity: book.isActive ? 1 : 0.56 }}>
                  <td>{book.id}</td>
                  <td><strong>{book.title}</strong></td>
                  <td>{book.author}</td>
                  <td>{book.sellerName}</td>
                  <td>${book.price?.toFixed(2)}</td>
                  <td style={{ color: book.stockQuantity < 5 ? '#9f2c2c' : 'inherit', fontWeight: book.stockQuantity < 5 ? '700' : '500' }}>{book.stockQuantity}</td>
                  <td>
                    <span style={{ color: book.isActive ? '#165843' : '#9f2c2c', fontWeight: '700', fontSize: '0.84rem' }}>
                      {book.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    {book.isActive && (
                      <button onClick={() => deactivate(book.id)} className="portal-danger">Deactivate</button>
                    )}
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
