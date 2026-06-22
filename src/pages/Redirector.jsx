import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Redirector() {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? '/transaksi' : '/login'} replace />;
}
