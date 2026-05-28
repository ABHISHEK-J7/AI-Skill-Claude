import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { EASE } from '../utils/animations';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('admin@aiskillclaude.com');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const rootRef = useRef(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo('[data-side]', { x: -40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.7, clearProps: 'transform' })
        .fromTo('[data-side-inner] > *', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1, clearProps: 'transform' }, '-=0.3')
        .fromTo('[data-form]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform' }, '-=0.5')
        .fromTo('[data-form] > *', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06, clearProps: 'transform' }, '-=0.3');
    },
    { scope: rootRef }
  );

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      nav('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={rootRef} className="min-h-screen grid lg:grid-cols-2">
      <div data-side className="hidden lg:flex flex-col justify-between p-12 bg-claude-slate text-claude-cream relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-claude-crail/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-claude-crail/10 blur-3xl" />
        <div data-side-inner className="relative z-10 contents">
          <Logo />
          <div>
            <div className="text-xs uppercase tracking-widest text-claude-crail">Admin Console</div>
            <h1 className="font-serif text-4xl mt-2 leading-tight">
              Manage every<br />trainee, trainer, course and test.
            </h1>
            <p className="text-claude-cream/70 mt-3 max-w-md">
              Sign in with the admin account to administer the Claude + Anthropic
              AI Training Program platform.
            </p>
          </div>
          <div className="text-xs text-claude-cream/50">© AI Skill Claude · Admin</div>
        </div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-12 bg-claude-cream">
        <div className="lg:hidden mb-6"><Logo /></div>
        <div data-form className="max-w-md w-full mx-auto">
          <h2 className="font-serif text-3xl text-claude-text">Sign in</h2>
          <p className="text-claude-subtle mt-1">Admin access only.</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button className="btn-primary w-full py-2.5 hover:scale-[1.02] active:scale-100 transition-transform" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 p-3 rounded-md bg-white border border-claude-border text-xs text-claude-subtle">
            <span className="font-medium text-claude-text">Seed admin:</span> admin@aiskillclaude.com / Admin@123
          </div>
        </div>
      </div>
    </div>
  );
}
