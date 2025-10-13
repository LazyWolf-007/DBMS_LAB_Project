import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import React from 'react';

// Import all your real page components
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import MyOrdersPage from './pages/MyOrdersPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminProductListPage from './pages/AdminProductListPage';
import AdminProductAddPage from './pages/AdminProductAddPage';
import AdminProductEditPage from './pages/AdminProductEditPage';
import AdminOrderListPage from './pages/AdminOrderListPage';

// Import Layout & Protected Route components
import AdminProtectedRoute from './components/AdminProtectedRoute';
import Navbar from './components/Navbar';

// Import Contexts
import { useAuth } from './context/AuthContext';
import { useCart } from './context/CartContext';
import './App.css';

function App() {
  const { user, logout } = useAuth();
  const { cartItemCount, clearCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdminPage = location.pathname.startsWith('/admin');

  const handleLogout = () => {
    logout();
    clearCart();
    navigate('/login');
  };

  return (
    <>
      {/* Conditionally render the customer Navbar so it doesn't show on admin pages */}
      {!isAdminPage && <Navbar handleLogout={handleLogout} />}
      
      <main style={isAdminPage ? {} : { padding: '1rem 2rem' }}>
        <Routes>
          {/* Customer Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/search/:keyword" element={<SearchPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/my-orders" element={<MyOrdersPage />} />
          
          {/* Admin Routes */}
          <Route element={<AdminProtectedRoute />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/products" element={<AdminProductListPage />} />
            <Route path="/admin/product/add" element={<AdminProductAddPage />} />
            <Route path="/admin/product/:id/edit" element={<AdminProductEditPage />} />
            <Route path="/admin/orders" element={<AdminOrderListPage />} />
          </Route>
        </Routes>
      </main>
    </>
  );
}

export default App;