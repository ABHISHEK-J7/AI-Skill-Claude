import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CourseAPI } from '../../services/endpoints';
import CourseCard from '../../components/cards/CourseCard';
import { PROGRAM } from '../../data/program';
import { EASE } from '../../utils/animations';

gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  const [courses, setCourses] = useState([]);
  const heroRef = useRef(null);
  const modulesRef = useRef(null);
  const toolsRef = useRef(null);
  const ctaRef = useRef(null);

  useEffect(() => {
    CourseAPI.list().then(({ data }) => setCourses(data.data || [])).catch(() => {});
  }, []);

  useGSAP(
    () => {
      // Hero text + CTAs
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo('[data-hero-badge]', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform' })
        .fromTo('[data-hero-title] > span', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, clearProps: 'transform' }, '-=0.2')
        .fromTo('[data-hero-sub]', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform' }, '-=0.4')
        .fromTo('[data-hero-cta] > *', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08, clearProps: 'transform' }, '-=0.3')
        .fromTo('[data-hero-pills] > *', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.06, clearProps: 'transform' }, '-=0.25')
        .fromTo('[data-hero-terminal]', { autoAlpha: 0, scale: 0.97, y: 20 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.7, ease: EASE.back, clearProps: 'transform' }, '-=0.7')
        .fromTo('[data-terminal-line]', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.09, clearProps: 'transform' }, '-=0.4')
        .fromTo('[data-hero-badge-float]', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: EASE.back, clearProps: 'transform' }, '-=0.2');

      // Scroll-triggered reveals for module cards
      ScrollTrigger.batch('[data-module-card]', {
        start: 'top 88%',
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { autoAlpha: 0, y: 30 },
            { autoAlpha: 1, y: 0, duration: 0.7, ease: EASE.out, stagger: 0.1, overwrite: true, clearProps: 'transform' }
          ),
      });

      gsap.utils.toArray('[data-section-heading]').forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1, y: 0, duration: 0.6, ease: EASE.out, clearProps: 'transform',
            scrollTrigger: { trigger: el, start: 'top 85%' },
          }
        );
      });

      gsap.fromTo(
        '[data-tools-pill]',
        { autoAlpha: 0, y: 14, scale: 0.9 },
        {
          autoAlpha: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.05, ease: EASE.back, clearProps: 'transform',
          scrollTrigger: { trigger: toolsRef.current, start: 'top 80%' },
        }
      );

      gsap.fromTo(
        '[data-cta] > *',
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, ease: EASE.out, clearProps: 'transform',
          scrollTrigger: { trigger: ctaRef.current, start: 'top 85%' },
        }
      );
    },
    { scope: heroRef, dependencies: [courses.length] }
  );

  const titleWords = ['Build', 'with', 'Claude', 'and', 'ship', 'AI-first', 'projects.'];

  return (
    <div ref={heroRef}>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-claude-cream via-claude-paper to-claude-manilla/40" />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-claude-crail/10 blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-claude-manilla/30 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <div data-hero-badge className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-claude-crail/10 border border-claude-crail/30 text-claude-crailDark text-xs font-medium mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-claude-crail animate-pulse" />
              AI Ready Engineer Program · For B.Tech students
            </div>
            <h1 data-hero-title className="font-serif text-4xl md:text-5xl lg:text-6xl text-claude-text leading-tight">
              {titleWords.map((w, i) => (
                <span key={i} className="inline-block mr-3">
                  {w === 'Claude' ? <span className="text-claude-crail">{w}</span> : w}
                </span>
              ))}
            </h1>
            <p data-hero-sub className="mt-5 text-lg text-claude-subtle max-w-xl">
              A 72-hour, hands-on training plan covering Claude fundamentals, agentic
              orchestration, vibe coding, the Anthropic API, MCP, and a final capstone
              project.
            </p>
            <div data-hero-cta className="mt-7 flex flex-wrap gap-3">
              <Link to="/courses" className="btn-primary text-base px-5 py-3 hover:scale-105 transition-transform">Explore Courses</Link>
              <Link to="/about" className="btn-outline text-base px-5 py-3 hover:scale-105 transition-transform">About the Program</Link>
            </div>
            <div data-hero-pills className="mt-8 flex flex-wrap gap-5 text-sm text-claude-subtle">
              {['Claude', 'Claude Code', 'Anthropic API', 'MCP'].map((t) => (
                <div key={t} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-claude-crail" />{t}
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div data-hero-terminal className="relative bg-claude-slate rounded-2xl p-6 shadow-claudeLg overflow-hidden">
              <div className="flex items-center gap-1.5 mb-4">
                <span className="w-3 h-3 rounded-full bg-red-400/70" />
                <span className="w-3 h-3 rounded-full bg-amber-400/70" />
                <span className="w-3 h-3 rounded-full bg-green-400/70" />
                <span className="ml-3 text-xs text-claude-cream/60 font-mono">claude-code ~/training</span>
              </div>
              <div className="text-sm text-claude-cream/90 font-mono leading-relaxed space-y-1">
                <div data-terminal-line>$ claude</div>
                <div data-terminal-line>&nbsp;</div>
                <div data-terminal-line>&gt; Build an Express API and ship it.</div>
                <div data-terminal-line>&nbsp;</div>
                <div data-terminal-line>✓ Scaffolded server.js with GET /health</div>
                <div data-terminal-line>✓ Added POST /students route</div>
                <div data-terminal-line>✓ Wrote 4 tests — all passing</div>
                <div data-terminal-line>✓ Created README and pushed to GitHub</div>
                <div data-terminal-line>&nbsp;</div>
                <div data-terminal-line className="text-claude-crail">   You're AI ready.</div>
              </div>
            </div>
            <div data-hero-badge-float className="absolute -bottom-4 -right-4 bg-claude-crail text-white text-xs font-medium px-3 py-2 rounded-lg shadow-claudeLg rotate-3 hover:rotate-0 transition-transform">
              72 hours · 5 modules · 7 certifications
            </div>
          </div>
        </div>
      </section>

      {/* Modules */}
      <section ref={modulesRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div data-section-heading className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-widest text-claude-crail">Curriculum</div>
            <h2 className="font-serif text-3xl text-claude-text mt-1">Five modules. One job-ready engineer.</h2>
          </div>
          <Link to="/courses" className="btn-outline">View all</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.slice(0, 6).map((c) => (
            <div key={c._id} data-module-card>
              <CourseCard course={c} modulesCount={c.modulesCount || 0} to="/courses" />
            </div>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section ref={toolsRef} className="bg-claude-paper border-y border-claude-border py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h3 className="font-serif text-2xl text-claude-text" data-section-heading>Tools & platforms you'll master</h3>
          <div className="flex flex-wrap gap-2 mt-4">
            {PROGRAM.tools.map((t) => (
              <span key={t} data-tools-pill className="badge-manilla text-sm px-3 py-1.5 hover:bg-claude-crail/20 hover:text-claude-crailDark cursor-default transition-colors">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section ref={ctaRef} data-cta className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h3 className="font-serif text-3xl text-claude-text">Ready to become AI-ready?</h3>
        <p className="text-claude-subtle mt-2 max-w-xl mx-auto">
          Sign in with your trainee credentials to access courses, practice tasks, and mock tests.
        </p>
        <Link to="/login" className="btn-primary mt-6 text-base px-6 py-3 inline-flex hover:scale-105 transition-transform">Sign in</Link>
      </section>
    </div>
  );
}
