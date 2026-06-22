import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import PosPage from './pages/PosPage';
import StockPage from './pages/StockPage';
import DailyReportPage from './pages/DailyReportPage';
import MonthlyReportPage from './pages/MonthlyReportPage';
import Redirector from './pages/Redirector';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/transaksi" element={<PosPage />} />
              <Route path="/stok" element={<StockPage />} />
              <Route path="/laporan/harian" element={<DailyReportPage />} />
              <Route path="/laporan/bulanan" element={<MonthlyReportPage />} />
            </Route>
            <Route path="/redirector" element={<Redirector />} />
            <Route path="/" element={<Redirector />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
