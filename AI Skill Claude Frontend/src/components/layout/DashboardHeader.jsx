import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function DashboardHeader({ title, subtitle }) {
  const { user, logout } = useAuth();
  return (
    <header className="bg-white border-b border-claude-border px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-serif text-claude-text">{title}</h1>
        {subtitle && <p className="text-sm text-claude-subtle mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        <Link to="/" className="btn-ghost text-sm">Home</Link>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-claude-cream border border-claude-border">
          <div className="w-7 h-7 rounded-full bg-claude-crail text-white flex items-center justify-center text-xs font-semibold">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <span className="text-sm">{user?.name}</span>
        </div>
        <button onClick={logout} className="btn-outline text-sm lg:hidden">Logout</button>
      </div>
    </header>
  );
}
