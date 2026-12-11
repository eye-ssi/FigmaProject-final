import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { CustomerAuthProvider } from '@/context/CustomerAuthContext';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { CustomerProtectedRoute } from '@/components/CustomerProtectedRoute';
import { ScrollToTop } from '@/components/ScrollToTop';

// Customer-facing pages
import { UserLogin } from '@/pages/UserLogin';
import { UserRegister } from '@/pages/UserRegister';
import { ShopHome } from '@/pages/ShopHome';
import { LandingPage } from '@/pages/LandingPage';
import { ProductDetails } from '@/pages/ProductDetails';
import { Cart } from '@/pages/Cart';
import { Checkout } from '@/pages/Checkout';

// Admin auth
import { AdminLogin } from '@/pages/AdminLogin';

// Admin pages
import { Dashboard } from '@/pages/admin/Dashboard';
import { ProductManagement } from '@/pages/admin/ProductManagement';
import { AddEditProduct } from '@/pages/admin/AddEditProduct';
import { InventoryManagement } from '@/pages/admin/InventoryManagement';
import { TransactionManagement } from '@/pages/admin/TransactionManagement';
import { CustomerManagement } from '@/pages/admin/CustomerManagement';
import { Reports } from '@/pages/admin/Reports';
import { UserManagement } from '@/pages/admin/UserManagement';
import { ProfileSettings } from '@/pages/admin/ProfileSettings';
import { LogoutConfirmation } from '@/pages/admin/LogoutConfirmation';
import { Sales } from '@/pages/admin/Sales';
import { CustomerFeedback } from '@/pages/admin/CustomerFeedback';
import { Activity } from '@/pages/admin/Activity';
import { StoreSettings } from '@/pages/admin/StoreSettings';

function AdminRoutes() {
  return (
    <ProtectedRoute>
      <Routes>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<ProductManagement />} />
        <Route
          path="products/new"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <AddEditProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="products/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <AddEditProduct />
            </ProtectedRoute>
          }
        />
        <Route path="sales" element={<Sales />} />
        <Route path="inventory" element={<InventoryManagement />} />
        <Route path="transactions" element={<TransactionManagement />} />
        <Route
          path="customers"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <CustomerManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="feedback"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <CustomerFeedback />
            </ProtectedRoute>
          }
        />
        <Route
          path="reports"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <UserManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="activity"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <Activity />
            </ProtectedRoute>
          }
        />
        <Route
          path="store-settings"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <StoreSettings />
            </ProtectedRoute>
          }
        />
        <Route path="settings" element={<ProfileSettings />} />
        <Route path="logout" element={<LogoutConfirmation />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Routes>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <CustomerAuthProvider>
          <CartProvider>
            <Routes>
              {/* ── Customer storefront ── */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/shop" element={<ShopHome />} />
              <Route path="/login" element={<UserLogin />} />
              <Route path="/register" element={<UserRegister />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route
                path="/cart"
                element={
                  <CustomerProtectedRoute>
                    <Cart />
                  </CustomerProtectedRoute>
                }
              />
              <Route
                path="/checkout"
                element={
                  <CustomerProtectedRoute>
                    <Checkout />
                  </CustomerProtectedRoute>
                }
              />

              {/* ── Admin auth (public) ── */}
              <Route path="/admin-login" element={<AdminLogin />} />

              {/* ── Admin (protected) ── */}
              <Route path="/admin/*" element={<AdminRoutes />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CartProvider>
        </CustomerAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
