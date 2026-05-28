import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import Logo from '../../components/common/Logo';
import { useAuth } from '../../context/AuthContext';
import { EASE } from '../../utils/animations';

const QUICK = [
  { label: 'Admin (opens admin panel)', email: 'admin@aiskillclaude.com', password: 'Admin@123' },
  { label: 'Trainer · Aanya', email: 'aanya.trainer@aiskillclaude.com', password: 'Trainer@123' },
  { label: 'Trainee · Aarav', email: 'aarav@aiskillclaude.com', password: 'Trainee@123' },
];

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const rootRef = useRef(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo('[data-side]', { x: -40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.7, clearProps: 'transform' })
        .fromTo('[data-side-inner] > *', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1, clearProps: 'transform' }, '-=0.3')
        .fromTo('[data-form-card]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform' }, '-=0.5')
        .fromTo('[data-form-card] > *', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06, clearProps: 'transform' }, '-=0.3')
        .fromTo('[data-quick]', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08, clearProps: 'transform' }, '-=0.3');
    },
    { scope: rootRef }
  );

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome ${u.name.split(' ')[0]}!`);
      const dest =
        u.role === 'admin'
          ? null
          : u.role === 'trainer'
          ? '/trainer'
          : '/trainee';
      if (!dest) {
        // admin should use the admin app
        toast('Admin uses the separate Admin app at http://localhost:5174');
        nav('/');
      } else {
        nav(loc.state?.from?.pathname || dest, { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fill = (email, password) => {
    setEmail(email);
    setPassword(password);
  };

  return (
    <div ref={rootRef} className="min-h-screen grid lg:grid-cols-2">
      <div data-side className="hidden lg:flex flex-col justify-between p-12 bg-claude-slate text-claude-cream relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-claude-crail/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-claude-crail/10 blur-3xl" />
        <div data-side-inner className="relative z-10 contents">
          <Link to="/" className="text-claude-cream relative z-10"><Logo /></Link>
          <div className="relative z-10">
            <div className="text-xs uppercase tracking-widest text-claude-crail">AI Ready Engineer</div>
            <h1 className="font-serif text-4xl mt-2 leading-tight">Sign in to your<br />Claude training workspace.</h1>
            <p className="text-claude-cream/70 mt-3 max-w-md">
              Trainees, trainers, and admins use the same backend — and see a dashboard tailored to their role.
            </p>
          </div>
          <div className="text-xs text-claude-cream/50 relative z-10">© AI Skill Claude · Anthropic Training Program</div>
        </div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-12 bg-claude-cream">
        <div className="lg:hidden mb-6"><Logo /></div>
        <div data-form-card className="max-w-md w-full mx-auto">
          <h2 className="font-serif text-3xl text-claude-text">Welcome back</h2>
          <p className="text-claude-subtle mt-1">Sign in with your training account.</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="label">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="input" type="email" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} className="input" type="password" required />
            </div>
            <button className="btn-primary w-full py-2.5 text-base hover:scale-[1.02] active:scale-100 transition-transform" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6">
            <div className="text-xs uppercase tracking-widest text-claude-subtle mb-2">Quick fill (seed accounts)</div>
            <div className="space-y-2">
              {QUICK.map((q) => (
                <button key={q.email} data-quick onClick={() => fill(q.email, q.password)} className="w-full text-left p-3 rounded-md border border-claude-border bg-white hover:border-claude-crail/50 hover:-translate-y-0.5 hover:shadow-claude transition-all">
                  <div className="text-sm font-medium text-claude-text">{q.label}</div>
                  <div className="text-xs text-claude-subtle font-mono">{q.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
