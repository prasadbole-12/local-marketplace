import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { SnackbarProvider } from 'notistack';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Header from './components/common/Header';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './pages/ForgotPassword';

import ProductList from './components/products/ProductList';
import ProductDetail from './components/products/ProductDetail';

import UserProfile from './components/common/UserProfile';

import SellerDashboard from './components/seller/SellerDashboard';
import AdminDashboard from './components/admin/AdminDashboard';

import Cart from './components/buyer/Cart';
import Checkout from './components/buyer/Checkout';
import OrderHistory from './components/buyer/OrderHistory';

import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import ProductJourney from './pages/ProductJourney';
import ScanEntry from './pages/ScanEntry';
import Tracking from './pages/Tracking';
import BuyerDashboard from './pages/BuyerDashboard';
import Wishlist from './pages/Wishlist';
import Notifications from './pages/Notifications';

import theme from './styles/theme';
import GlobalStyles from './styles/GlobalStyles';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles />
      <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <AuthProvider>
          <CartProvider>
            <Router>
              <div className="App">
                <Header />
                <main style={{ minHeight: '80vh' }}>
                  <Routes>
                    {/* Public */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/products" element={<ProductList />} />
                    <Route path="/products/:id" element={<ProductDetail />} />
                    <Route path="/journey/:productId" element={<ProductJourney />} />
                    <Route path="/scan" element={<ScanEntry />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />

                    {/* Authenticated - any role */}
                    <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
                    <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                    <Route path="/orders/:orderId/track" element={<ProtectedRoute><Tracking /></ProtectedRoute>} />

                    {/* Buyer only */}
                    <Route path="/dashboard" element={<ProtectedRoute roles={['buyer']}><BuyerDashboard /></ProtectedRoute>} />
                    <Route path="/cart" element={<ProtectedRoute roles={['buyer']}><Cart /></ProtectedRoute>} />
                    <Route path="/checkout" element={<ProtectedRoute roles={['buyer']}><Checkout /></ProtectedRoute>} />
                    <Route path="/orders" element={<ProtectedRoute roles={['buyer']}><OrderHistory /></ProtectedRoute>} />
                    <Route path="/wishlist" element={<ProtectedRoute roles={['buyer']}><Wishlist /></ProtectedRoute>} />

                    {/* Seller only */}
                    <Route path="/seller/dashboard" element={<ProtectedRoute roles={['seller']}><SellerDashboard /></ProtectedRoute>} />

                    {/* Admin only */}
                    <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />

                    {/* 404 */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            </Router>
          </CartProvider>
        </AuthProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
