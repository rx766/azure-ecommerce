import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MsalProvider, MsalAuthenticationTemplate } from '@azure/msal-react';
import { PublicClientApplication, InteractionType } from '@azure/msal-browser';
import { msalConfig, loginRequest } from './config/azure';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import ProductManagement from './pages/admin/ProductManagement';
import OrderManagement from './pages/admin/OrderManagement';
import UserManagement from './pages/admin/UserManagement';
import Shop from './pages/consumer/Shop';
import Cart from './pages/consumer/Cart';
import Checkout from './pages/consumer/Checkout';
import OrderHistory from './pages/consumer/OrderHistory';
import Profile from './pages/consumer/Profile';

// Layout
import Layout from './components/Layout';

// Initialize MSAL instance
const msalInstance = new PublicClientApplication(msalConfig);

// Protected Route Component
function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole?: 'admin' | 'consumer' }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/shop'} replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { user, isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Redirect root based on user role */}
      <Route path="/" element={
        isAuthenticated ? (
          user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/shop" replace />
        ) : (
          <Navigate to="/login" replace />
        )
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute requiredRole="admin">
          <Layout>
            <AdminDashboard />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/admin/products" element={
        <ProtectedRoute requiredRole="admin">
          <Layout>
            <ProductManagement />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/admin/orders" element={
        <ProtectedRoute requiredRole="admin">
          <Layout>
            <OrderManagement />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute requiredRole="admin">
          <Layout>
            <UserManagement />
          </Layout>
        </ProtectedRoute>
      } />

      {/* Consumer Routes */}
      <Route path="/shop" element={
        <ProtectedRoute requiredRole="consumer">
          <Layout>
            <Shop />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/cart" element={
        <ProtectedRoute requiredRole="consumer">
          <Layout>
            <Cart />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/checkout" element={
        <ProtectedRoute requiredRole="consumer">
          <Layout>
            <Checkout />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/orders" element={
        <ProtectedRoute requiredRole="consumer">
          <Layout>
            <OrderHistory />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute requiredRole="consumer">
          <Layout>
            <Profile />
          </Layout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <MsalProvider instance={msalInstance}>
      <AuthProvider>
        <CartProvider>
          <Router>
            <div className="min-h-screen bg-gray-50">
              <AppRoutes />
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </MsalProvider>
  );
}

export default App;
