import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { bookshelfApi } from '../api/bookshelfApi'

const TABS = ['CURRENTLY_READING', 'WISHLIST', 'COMPLETED']
const TAB_LABELS = { CURRENTLY_READING: '📖 Currently Reading', WISHLIST: '🔖 Wishlist', COMPLETED: '✅ Completed' }

export default function BookshelfPage() {
  const [shelf, setShelf] = useState(null)
  const [activeTab, setActiveTab] = useState('CURRENTLY_READING')
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    bookshelfApi.get().then(r => setShelf(r.data)).finally(() => setLoading(false))
  }, [])

  const updateProgress = async (itemId, progressPercent) => {
    try {
      const item = shelf.items.find(i => i.id === itemId)
      await bookshelfApi.updateItem(itemId, { bookId: item.bookId, status: item.status, progressPercent: Number(progressPercent) })
      setShelf(prev => ({
        ...prev,
        items: prev.items.map(i => i.id === itemId ? { ...i, progressPercent: Number(progressPercent) } : i)
      }))
    } catch { setMsg('Could not update progress') }
  }

  const changeStatus = async (itemId, newStatus) => {
    try {
      const item = shelf.items.find(i => i.id === itemId)
      const res = await bookshelfApi.updateItem(itemId, { bookId: item.bookId, status: newStatus, progressPercent: item.progressPercent })
      setShelf(prev => ({
        ...prev,
        items: prev.items.map(i => i.id === itemId ? { ...i, status: res.data.status, progressPercent: res.data.progressPercent } : i)
      }))
      setMsg(`Moved to ${TAB_LABELS[newStatus]}`)
      setTimeout(() => setMsg(''), 2000)
    } catch { setMsg('Could not update status') }
  }

  const removeItem = async (itemId) => {
    try {
      await bookshelfApi.removeItem(itemId)
      setShelf(prev => ({ ...prev, items: prev.items.filter(i => i.id !== itemId) }))
    } catch { setMsg('Could not remove item') }
  }

  const filteredItems = shelf?.items.filter(i => i.status === activeTab) || []

  if (loading) return <p className="books-loading">Loading bookshelf...</p>

  return (
    <div className="shelf-page">
      <nav className="books-nav">
        <Link to="/" className="books-nav-link">← Home</Link>
        <h2 className="books-nav-title">My Virtual Bookshelf</h2>
      </nav>

      {msg && <div className="books-toast">{msg}</div>}

      <div className="shelf-wrap">
        <div className="shelf-tabs">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shelf-tab ${activeTab === tab ? 'active' : ''}`}
            >
              {TAB_LABELS[tab]}
              <span className="shelf-tab-count">{shelf?.items.filter(i => i.status === tab).length || 0}</span>
            </button>
          ))}
        </div>

        <div className="shelf-grid">
          {filteredItems.length === 0 ? (
            <div className="books-empty-wrap" style={{ margin: 0, gridColumn: '1/-1' }}>
              <p>No books here yet. <Link to="/">Browse books</Link> to add some!</p>
            </div>
          ) : filteredItems.map(item => (
            <article key={item.id} className="shelf-card">
              <div className="shelf-cover-wrap">
                {item.bookCoverImageUrl
                  ? <img src={item.bookCoverImageUrl} alt={item.bookTitle} className="shelf-cover" />
                  : <div className="shelf-cover-fallback">📖</div>}
              </div>
              <div className="shelf-body">
                <h3 className="shelf-title">{item.bookTitle}</h3>
                <p className="shelf-author">{item.bookAuthor}</p>
                <p className="shelf-rating">⭐ {item.bookAverageRating?.toFixed(1) || '—'}</p>

                {item.status === 'CURRENTLY_READING' && (
                  <div className="shelf-progress">
                    <div className="shelf-progress-head">
                      <span>Progress</span>
                      <span style={{ fontWeight: 'bold' }}>{item.progressPercent}%</span>
                    </div>
                    <div className="shelf-progress-track">
                      <div className="shelf-progress-fill" style={{ width: `${item.progressPercent}%` }} />
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={item.progressPercent}
                      onChange={e => updateProgress(item.id, e.target.value)}
                    />
                  </div>
                )}

                <div className="shelf-move">
                  <small>Move to: </small>
                  {TABS.filter(t => t !== item.status).map(t => (
                    <button key={t} onClick={() => changeStatus(item.id, t)} className="shelf-move-btn">
                      {TAB_LABELS[t].split(' ')[0]}
                    </button>
                  ))}
                </div>

                <button onClick={() => removeItem(item.id)} className="shelf-remove">Remove</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
