import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageTransition from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen bg-claude-cream">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </div>
    </div>
  );
}
