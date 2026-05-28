import { useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  LayoutDashboard,
  Boxes,
  BookOpen,
  Layers,
  Lightbulb,
  ClipboardList,
  FileCheck2,
  FilePlus2,
  Inbox,
  LogOut,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { EASE } from '../utils/animations';

const NAV = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/batches', label: 'Manage Batches', Icon: Boxes },
  { to: '/courses', label: 'Manage Courses', Icon: BookOpen },
  { to: '/modules', label: 'Manage Modules', Icon: Layers },
  { to: '/tasks/trainer', label: 'Trainer Tasks', Icon: Lightbulb },
  { to: '/tasks/trainee', label: 'Trainee Tasks', Icon: ClipboardList },
  { to: '/mock-tests', label: 'Mock Tests', Icon: FileCheck2 },
  { to: '/mock-tests/new', label: 'Create Mock Test', Icon: FilePlus2 },
  { to: '/submissions', label: 'Submissions', Icon: Inbox },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        '[data-side-logo]',
        { autoAlpha: 0, x: -16 },
        { autoAlpha: 1, x: 0, duration: 0.5, ease: EASE.out, clearProps: 'transform' }
      );
      gsap.fromTo(
        '[data-side-userbox]',
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.1, ease: EASE.out, clearProps: 'transform' }
      );
      gsap.fromTo(
        '[data-side-link]',
        { autoAlpha: 0, x: -14 },
        { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.04, delay: 0.15, ease: EASE.out, clearProps: 'transform' }
      );
      gsap.fromTo(
        '[data-side-logout]',
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.4, delay: 0.55, ease: EASE.out, clearProps: 'transform' }
      );
    },
    { scope: ref }
  );

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
      isActive
        ? 'bg-claude-crail text-white shadow-claudeLg translate-x-1'
        : 'text-claude-cream/80 hover:bg-claude-ink hover:translate-x-1'
    }`;

  return (
    <aside
      ref={ref}
      className="hidden md:flex w-60 lg:w-64 flex-col bg-claude-slate text-claude-cream h-screen sticky top-0 px-4 py-6 border-r border-claude-ink shrink-0"
    >
      <div data-side-logo><Logo /></div>

      <div data-side-userbox className="mt-6 px-3 py-3 rounded-lg bg-claude-ink/60 border border-claude-ink">
        <div className="text-[10px] uppercase tracking-widest text-claude-crail">Admin</div>
        <div className="font-medium truncate">{user?.name}</div>
        <div className="text-xs text-claude-cream/60 truncate">{user?.email}</div>
      </div>

      <nav className="mt-4 space-y-1 flex-1 overflow-y-auto">
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} data-side-link to={to} end={to === '/'} className={linkClass}>
            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        data-side-logout
        onClick={() => { logout(); nav('/login'); }}
        className="mt-4 btn-outline w-full inline-flex items-center gap-2 text-claude-text"
      >
        <LogOut className="w-4 h-4" strokeWidth={1.75} />
        Logout
      </button>
    </aside>
  );
}
