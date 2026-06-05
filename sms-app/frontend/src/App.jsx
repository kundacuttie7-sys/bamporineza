/**
 * ES Module | src/App.jsx
 * Root router. Defines all application routes and guards access with
 * PrivateRoute (requires login) and AdminRoute (requires admin role).
 *
 * Custom hooks used:
 * - useAuth() — from AuthContext. Provides: { isAuthenticated, isAdmin, loading }
 *
 * Complex logic:
 * - PrivateRoute: shows nothing while auth is loading, then redirects to /login if not authenticated.
 * - AdminRoute: redirects non-admins to / instead of showing a 403 page.
 */

import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import AppLayout from "./components/AppLayout.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import StockInPage from "./pages/StockInPage.jsx";
import StockOutPage from "./pages/StockOutPage.jsx";
import ReportsPage from "./pages/ReportsPage.jsx";
import UsersPage from "./pages/UsersPage.jsx";

function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected routes */}
      <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route index element={<StockInPage />} />
        <Route path="stockout" element={<StockOutPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="users" element={<AdminRoute><UsersPage /></AdminRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
