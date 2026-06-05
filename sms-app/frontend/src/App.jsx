// Importa Navigate, Route, Routes zishinzwe kugenda mu maburasi
import { Navigate, Route, Routes } from "react-router-dom";
// Importa hook ishinzwe kumenya niba umukoresha yinjiye no kumenya uruhare rwe
import { useAuth } from "./context/AuthContext.jsx";
// Importa imbonezamubano nkuru (sidebar n'ahantu amabara yerekana)
import AppLayout from "./components/AppLayout.jsx";
// Importa paji zo gutunga sisitemu
import LoginPage from "./pages/LoginPage.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import StockInPage from "./pages/StockInPage.jsx";
import StockOutPage from "./pages/StockOutPage.jsx";
import ReportsPage from "./pages/ReportsPage.jsx";
// Importa paji y'abakoresha (admin gusa)
import UsersPage from "./pages/UsersPage.jsx";

// Porogaramu isuzuma niba umukoresha yinjiye mbere yo kubasha gusura inzira zifunzwe
function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Porogaramu isuzuma niba umukoresha ari admin mbere yo kubasha gusura inzira za admin
function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  // Niba umukoresha yinjiye ariko si admin, musubize ku paji nkuru
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

// Porogaramu nkuru igena inzira zose za sisitemu
export default function App() {
  return (
    <Routes>
      {/* Inzira zifunguye: zisaba kwinjira */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Inzira zifunzwe: zisaba umukoresha yinjiye */}
      <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route index element={<StockInPage />} />
        <Route path="stockout" element={<StockOutPage />} />
        <Route path="reports" element={<ReportsPage />} />

        {/* Inzira ya admin gusa: gucunga abakoresha */}
        <Route path="users" element={
          <AdminRoute><UsersPage /></AdminRoute>
        } />
      </Route>

      {/* Inzira zitazwi zisubizwa ku paji nkuru */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
