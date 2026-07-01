import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Layout Components
import Navbar from './components/Navbar.jsx';
import CartDrawer from './components/CartDrawer.jsx';

// Pages
import Home from './pages/Home.jsx';
import Menu from './pages/Menu.jsx';
import Login from './pages/Login.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderTracking from './pages/OrderTracking.jsx';
import Reservations from './pages/Reservations.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import KitchenDashboard from './pages/KitchenDashboard.jsx';
import DeliveryDashboard from './pages/DeliveryDashboard.jsx';
import CashierDashboard from './pages/CashierDashboard.jsx';
import Profile from './pages/Profile.jsx';
import OrderHistory from './pages/OrderHistory.jsx';

// Protected Route wrapper
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user } = useSelector((state) => state.auth);
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <Router>
      {/* Navbar */}
      <Navbar onCartToggle={() => setCartOpen(true)} />

      {/* Slide-out Cart Drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Routes */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reservations" element={<Reservations />} />

        <Route path="/checkout" element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        } />

        <Route path="/order-tracking/:id" element={
          <ProtectedRoute>
            <OrderTracking />
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />

        <Route path="/orders" element={
          <ProtectedRoute>
            <OrderHistory />
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        {/* Kitchen Routes */}
        <Route path="/kitchen/dashboard" element={
          <ProtectedRoute allowedRoles={['kitchen', 'admin']}>
            <KitchenDashboard />
          </ProtectedRoute>
        } />

        {/* Delivery Routes */}
        <Route path="/delivery/dashboard" element={
          <ProtectedRoute allowedRoles={['delivery', 'admin']}>
            <DeliveryDashboard />
          </ProtectedRoute>
        } />

        {/* Cashier Routes */}
        <Route path="/cashier/dashboard" element={
          <ProtectedRoute allowedRoles={['cashier', 'admin']}>
            <CashierDashboard />
          </ProtectedRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
