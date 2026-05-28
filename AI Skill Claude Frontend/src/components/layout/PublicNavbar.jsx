import { Link, NavLink } from 'react-router-dom';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

export default function PublicNavbar() {
  const { user, logout } = useAuth();
  const dashHref =
    user?.role === 'admin' ? '/admin' : user?.role === 'trainer' ? '/trainer' : '/trainee';

  const linkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-medium rounded-md transition ${
      isActive ? 'text-claude-crail bg-claude-crail/10' : 'text-claude-text hover:bg-claude-paper'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-claude-cream/80 backdrop-blur border-b border-claude-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/"><Logo /></Link>
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/about" className={linkClass}>About</NavLink>
          <NavLink to="/courses" className={linkClass}>Courses</NavLink>
          <NavLink to="/certifications" className={linkClass}>Certifications</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link to={dashHref} className="btn-outline">Dashboard</Link>
              <button onClick={logout} className="btn-ghost">Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn-primary">Login</Link>
          )}
        </div>
      </div>
    </header>
  );
}
