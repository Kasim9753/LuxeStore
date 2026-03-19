import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider }  from './context/AuthContext'
import { CartProvider }  from './context/CartContext'
import AuthModal         from './components/auth/AuthModal'
import CartDrawer        from './components/cart/CartDrawer'
import ProtectedRoute    from './components/ProtectedRoute'
import Layout            from './layout/Layout'
import Home              from './pages/Home'
import About             from './pages/About'
import Products          from './pages/Products'
import Contact           from './pages/Contact'
import ProfilePage       from './pages/user/ProfilePage'
import OrdersPage        from './pages/user/OrdersPage'
import WishlistPage      from './pages/user/WishlistPage'
import SettingsPage      from './pages/user/SettingsPage'
import CheckoutPage      from './pages/checkout/CheckoutPage'

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AuthModal />
          <CartDrawer />
          <Layout>
            <Routes>
              <Route path="/"         element={<Home />} />
              <Route path="/about"    element={<About />} />
              <Route path="/products" element={<Products />} />
              <Route path="/contact"  element={<Contact />} />
              <Route path="/profile"  element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/orders"   element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
              <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            </Routes>
          </Layout>
        </CartProvider>
      </AuthProvider>
    </Router>
  )
}
