import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    navigate('/transaksi', { replace: true });
    return null;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Username harus diisi');
      return;
    }
    if (!password) {
      setError('Password harus diisi');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const result = login(username.trim(), password);
      setLoading(false);
      if (result.success) {
        navigate('/transaksi', { replace: true });
      } else {
        setError(result.error);
        setPassword('');
      }
    }, 300);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-primary-active">
      <div className="bg-white rounded-xl shadow-lg p-10 w-full max-w-sm mx-4">
        <h1 className="text-3xl font-bold text-center text-primary mb-2">Aplikasi Kasir</h1>
        <p className="text-center text-slate-400 text-sm mb-8">Masuk ke sistem POS Toko</p>
        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-2.5 rounded-lg text-sm mb-4">{error}</div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Username</label>
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light"
              placeholder="Masukkan username" autoComplete="username"
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Password</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light"
              placeholder="Masukkan password" autoComplete="current-password"
            />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3 text-base font-semibold bg-primary text-white rounded-lg hover:bg-primary-hover active:bg-primary-active disabled:bg-slate-300 disabled:text-slate-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}
