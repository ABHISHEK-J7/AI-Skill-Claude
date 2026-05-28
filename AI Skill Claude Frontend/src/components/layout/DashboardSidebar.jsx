import { useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  FileCheck2,
  Trophy,
  TrendingUp,
  Award,
  GraduationCap,
  Lightbulb,
  LogOut,
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { EASE } from '../../utils/animations';

const TRAINEE = [
  { to: '/trainee', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/trainee/courses', label: 'My Courses', Icon: BookOpen },
  { to: '/trainee/tasks', label: 'Practice Tasks', Icon: ClipboardList },
  { to: '/trainee/mock-tests', label: 'Mock Tests', Icon: FileCheck2 },
  { to: '/trainee/results', label: 'My Results', Icon: Trophy },
  { to: '/trainee/progress', label: 'Progress', Icon: TrendingUp },
  { to: '/trainee/certificates', label: 'Certificates', Icon: Award },
];
const TRAINER = [
  { to: '/trainer', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/trainer/courses', label: 'Assigned Courses', Icon: GraduationCap },
  { to: '/trainer/tasks', label: 'Concepts to Deliver', Icon: Lightbulb },
  { to: '/trainer/submissions', label: 'Trainee Submissions', Icon: ClipboardList },
];

export default function DashboardSidebar({ variant }) {
  const items = variant === 'trainer' ? TRAINER : TRAINEE;
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        '[data-sidebar-logo]',
        { autoAlpha: 0, x: -16 },
        { autoAlpha: 1, x: 0, duration: 0.5, ease: EASE.out, clearProps: 'transform' }
      );
      gsap.fromTo(
        '[data-sidebar-userbox]',
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.1, ease: EASE.out, clearProps: 'transform' }
      );
      gsap.fromTo(
        '[data-sidebar-link]',
        { autoAlpha: 0, x: -14 },
        { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.05, delay: 0.15, ease: EASE.out, clearProps: 'transform' }
      );
    },
    { scope: ref }
  );

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
      isActive
        ? 'bg-claude-crail text-white shadow-claudeLg translate-x-1'
        : 'text-claude-text hover:bg-claude-paper hover:translate-x-1'
    }`;

  return (
    <aside
      ref={ref}
      className="hidden md:flex w-60 lg:w-64 flex-col bg-claude-cream border-r border-claude-border h-screen sticky top-0 px-4 py-6 shrink-0"
    >
      <Link to="/" data-sidebar-logo className="mb-6"><Logo /></Link>

      <div data-sidebar-userbox className="px-3 py-3 mb-4 rounded-lg bg-claude-manilla/30 border border-claude-border">
        <div className="text-xs uppercase tracking-widest text-claude-subtle">Signed in</div>
        <div className="font-medium text-claude-text truncate">{user?.name}</div>
        <div className="text-xs text-claude-subtle capitalize">{user?.role}</div>
      </div>

      <nav className="flex-1 space-y-1">
        {items.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            data-sidebar-link
            to={to}
            end={to === '/trainee' || to === '/trainer'}
            className={linkClass}
          >
            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        onClick={() => { logout(); nav('/login'); }}
        className="mt-4 btn-outline w-full inline-flex items-center gap-2"
      >
        <LogOut className="w-4 h-4" strokeWidth={1.75} />
        Logout
      </button>
    </aside>
  );
}
