import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'

// Public pages
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import BookListingPage from './pages/BookListingPage'
import BookDetailPage from './pages/BookDetailPage'

// Customer pages
import CartPage from './pages/CartPage'
import OrderHistoryPage from './pages/OrderHistoryPage'
import OrderDetailPage from './pages/OrderDetailPage'
import BookshelfPage from './pages/BookshelfPage'

// Seller pages
import SellerBooksPage from './pages/seller/SellerBooksPage'
import BookFormPage from './pages/seller/BookFormPage'
import SellerOrdersPage from './pages/seller/SellerOrdersPage'

// Admin pages
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminBooksPage from './pages/admin/AdminBooksPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<BookListingPage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Customer */}
          <Route path="/cart" element={<ProtectedRoute roles={['CUSTOMER']}><CartPage /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute roles={['CUSTOMER']}><OrderHistoryPage /></ProtectedRoute>} />
          <Route path="/orders/:id" element={<ProtectedRoute roles={['CUSTOMER']}><OrderDetailPage /></ProtectedRoute>} />
          <Route path="/bookshelf" element={<ProtectedRoute roles={['CUSTOMER']}><BookshelfPage /></ProtectedRoute>} />

          {/* Seller */}
          <Route path="/seller" element={<ProtectedRoute roles={['SELLER']}><SellerBooksPage /></ProtectedRoute>} />
          <Route path="/seller/books" element={<ProtectedRoute roles={['SELLER']}><SellerBooksPage /></ProtectedRoute>} />
          <Route path="/seller/books/new" element={<ProtectedRoute roles={['SELLER']}><BookFormPage /></ProtectedRoute>} />
          <Route path="/seller/books/:id/edit" element={<ProtectedRoute roles={['SELLER']}><BookFormPage /></ProtectedRoute>} />
          <Route path="/seller/orders" element={<ProtectedRoute roles={['SELLER']}><SellerOrdersPage /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminUsersPage /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><AdminUsersPage /></ProtectedRoute>} />
          <Route path="/admin/books" element={<ProtectedRoute roles={['ADMIN']}><AdminBooksPage /></ProtectedRoute>} />
          <Route path="/admin/orders" element={<ProtectedRoute roles={['ADMIN']}><AdminOrdersPage /></ProtectedRoute>} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
