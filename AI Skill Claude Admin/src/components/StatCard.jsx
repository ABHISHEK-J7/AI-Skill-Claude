import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import Counter from './Counter';
import { EASE } from '../utils/animations';

export default function StatCard({ label, value, sub, accent = 'crail', suffix = '' }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      gsap.fromTo(
        ref.current,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.55, ease: EASE.out, clearProps: 'transform,visibility' }
      );
    },
    { scope: ref }
  );

  const bg = {
    crail: 'bg-claude-crail/10 text-claude-crailDark',
    slate: 'bg-claude-slate/10 text-claude-slate',
    manilla: 'bg-claude-manilla/40 text-claude-text',
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
  }[accent];

  const numeric =
    typeof value === 'number' ||
    (value !== '' && value !== null && value !== undefined && !isNaN(Number(value)));

  return (
    <div ref={ref} className="card p-5 hover:-translate-y-0.5 hover:shadow-claudeLg transition-all">
      <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${bg}`}>{label}</div>
      <div className="mt-2 text-3xl font-serif text-claude-text">
        {numeric ? <Counter value={Number(value)} suffix={suffix} /> : value}
      </div>
      {sub && <div className="text-xs text-claude-subtle mt-1">{sub}</div>}
    </div>
  );
}
