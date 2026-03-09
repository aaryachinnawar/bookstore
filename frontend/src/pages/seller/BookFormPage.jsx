import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { bookApi } from '../../api/bookApi'

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Technology', 'Biography', 'Mystery', 'Romance']

export default function BookFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [form, setForm] = useState({ title: '', author: '', description: '', price: '', category: 'Fiction', coverImageUrl: '', stockQuantity: 0 })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(isEdit)

  useEffect(() => {
    if (isEdit) {
      bookApi.getById(id)
        .then(r => {
          const b = r.data
          setForm({ title: b.title, author: b.author, description: b.description || '', price: b.price, category: b.category, coverImageUrl: b.coverImageUrl || '', stockQuantity: b.stockQuantity })
        })
        .finally(() => setInitialLoading(false))
    }
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      if (isEdit) await bookApi.update(id, { ...form, price: Number(form.price), stockQuantity: Number(form.stockQuantity) })
      else await bookApi.create({ ...form, price: Number(form.price), stockQuantity: Number(form.stockQuantity) })
      navigate('/seller/books')
    } catch (err) {
      const data = err?.response?.data
      if (data?.errors) setErrors(data.errors)
      else setErrors({ general: data?.message || 'Save failed' })
    } finally { setLoading(false) }
  }

  if (initialLoading) return <p className="books-loading">Loading...</p>

  return (
    <div className="seller-form-page">
      <nav className="books-nav">
        <Link to="/seller/books" className="books-nav-link">← My Books</Link>
        <h2 className="books-nav-title">{isEdit ? 'Edit Book' : 'Add New Book'}</h2>
      </nav>

      <div className="seller-form-wrap">
        {errors.general && <p className="books-inline-alert" style={{ margin: '0 auto 14px', maxWidth: '720px' }}>{errors.general}</p>}

        <div className="seller-form-card">
        <form onSubmit={handleSubmit} className="seller-form">
          {[
            { label: 'Title', key: 'title', type: 'text', required: true },
            { label: 'Author', key: 'author', type: 'text', required: true },
            { label: 'Price ($)', key: 'price', type: 'number', required: true },
            { label: 'Stock Quantity', key: 'stockQuantity', type: 'number', required: true },
            { label: 'Cover Image URL', key: 'coverImageUrl', type: 'url', required: false },
          ].map(({ label, key, type, required }) => (
            <div key={key} className="seller-field">
              <label>{label}{required && ' *'}</label>
              <input
                type={type}
                value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                required={required}
                min={type === 'number' ? 0 : undefined}
                step={key === 'price' ? '0.01' : undefined}
                className={`seller-input ${errors[key] ? 'error' : ''}`}
              />
              {errors[key] && <small className="seller-field-error">{errors[key]}</small>}
            </div>
          ))}

          <div className="seller-field">
            <label>Category *</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="seller-select">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="seller-field">
            <label>Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} className="seller-textarea" style={{ resize: 'vertical' }} />
          </div>

          <div className="seller-form-actions">
            <Link to="/seller/books" className="books-secondary-btn">Cancel</Link>
            <button type="submit" disabled={loading} className="books-primary-btn" style={{ width: 'auto' }}>
              {loading ? 'Saving...' : isEdit ? 'Update Book' : 'Add Book'}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  )
}
