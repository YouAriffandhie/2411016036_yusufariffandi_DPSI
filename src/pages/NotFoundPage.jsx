import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="text-center py-20">
      <h1 className="text-6xl font-bold text-slate-400 mb-4">404</h1>
      <h2 className="text-xl font-semibold mb-3">Halaman Tidak Ditemukan</h2>
      <p className="text-sm text-slate-400 mb-6">Halaman yang Anda cari tidak tersedia.</p>
      <button onClick={() => navigate(isAuthenticated ? '/transaksi' : '/login')}
        className="btn-primary">
        {isAuthenticated ? 'Kembali ke Transaksi' : 'Ke Halaman Login'}
      </button>
    </div>
  );
}
