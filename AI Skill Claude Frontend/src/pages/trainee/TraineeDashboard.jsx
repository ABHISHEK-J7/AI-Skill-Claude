import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, BookOpen, ClipboardList, FileCheck2 } from 'lucide-react';
import DashboardHeader from '../../components/layout/DashboardHeader';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import { DashboardAPI } from '../../services/endpoints';
import { EASE } from '../../utils/animations';

export default function TraineeDashboard() {
  const [stats, setStats] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    DashboardAPI.trainee().then(({ data }) => setStats(data.data));
  }, []);

  useGSAP(
    () => {
      if (!stats) return;
      gsap.fromTo('[data-panel]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.15, ease: EASE.out, clearProps: 'transform' });
      gsap.fromTo('[data-quick-tile]', { autoAlpha: 0, y: 16, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.08, delay: 0.35, ease: EASE.back, clearProps: 'transform' });
    },
    { scope: ref, dependencies: [stats] }
  );

  return (
    <div ref={ref}>
      <DashboardHeader title="Trainee Dashboard" subtitle="Your AI training at a glance" />
      <div className="p-4 sm:p-8 space-y-6">
        {!stats ? <Loader /> : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Practice tasks" value={stats.tasks} sub="Assigned to you" />
              <StatCard label="Submissions" value={stats.submissions} sub={`${stats.reviewedSubmissions} reviewed`} accent="manilla" />
              <StatCard label="Tests attempted" value={stats.attempts.length} accent="slate" />
              <StatCard label="Overall progress" value={stats.overallProgress} suffix="%" accent="green" />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div data-panel className="card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl text-claude-text">Progress by course</h2>
                  <Link to="/trainee/progress" className="btn-ghost text-xs">See all</Link>
                </div>
                <div className="space-y-4 mt-4">
                  {stats.progress.length === 0 && <p className="text-sm text-claude-subtle">No progress yet — start a task or a mock test.</p>}
                  {stats.progress.map((p) => (
                    <div key={p._id}>
                      <div className="flex items-center justify-between text-sm">
                        <div className="font-medium text-claude-text">{p.courseId?.title}</div>
                        <div className="text-claude-subtle">{p.overallProgress}%</div>
                      </div>
                      <div className="h-2 mt-1 rounded-full bg-claude-cream overflow-hidden">
                        <div className="h-full bg-claude-crail" style={{ width: `${p.overallProgress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div data-panel className="card p-6">
                <h2 className="font-serif text-xl text-claude-text">Recent test attempts</h2>
                <div className="mt-4 space-y-3">
                  {stats.attempts.length === 0 && <p className="text-sm text-claude-subtle">No attempts yet — visit Mock Tests to begin.</p>}
                  {stats.attempts.slice(0, 5).map((a) => (
                    <div key={a._id} className="flex items-center justify-between p-3 rounded-md bg-claude-paper border border-claude-border">
                      <div>
                        <div className="font-medium text-sm text-claude-text">{a.mockTestId?.title}</div>
                        <div className="text-xs text-claude-subtle">{new Date(a.submittedAt).toLocaleString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-claude-crail font-semibold">{a.score}/{a.mockTestId?.totalMarks}</div>
                        <div className="text-xs text-claude-subtle">{a.percentage}%</div>
                      </div>
                    </div>
                  ))}
                </div>
                <Link to="/trainee/results" className="btn-outline mt-4 w-full text-sm">View all results</Link>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <Link to="/trainee/courses" data-quick-tile className="card p-5 hover:shadow-claudeLg hover:-translate-y-1 transition-all duration-300 group">
                <div className="flex items-start justify-between">
                  <BookOpen className="w-5 h-5 text-claude-crail" strokeWidth={1.75} />
                  <ArrowRight className="w-4 h-4 text-claude-subtle group-hover:text-claude-crail group-hover:translate-x-1 transition-all" strokeWidth={1.75} />
                </div>
                <div className="text-xs uppercase tracking-widest text-claude-crail mt-3">Learn</div>
                <div className="font-serif text-lg mt-1 group-hover:text-claude-crailDark transition-colors">My Courses</div>
              </Link>
              <Link to="/trainee/tasks" data-quick-tile className="card p-5 hover:shadow-claudeLg hover:-translate-y-1 transition-all duration-300 group">
                <div className="flex items-start justify-between">
                  <ClipboardList className="w-5 h-5 text-claude-crail" strokeWidth={1.75} />
                  <ArrowRight className="w-4 h-4 text-claude-subtle group-hover:text-claude-crail group-hover:translate-x-1 transition-all" strokeWidth={1.75} />
                </div>
                <div className="text-xs uppercase tracking-widest text-claude-crail mt-3">Practice</div>
                <div className="font-serif text-lg mt-1 group-hover:text-claude-crailDark transition-colors">Tasks</div>
              </Link>
              <Link to="/trainee/mock-tests" data-quick-tile className="card p-5 hover:shadow-claudeLg hover:-translate-y-1 transition-all duration-300 group">
                <div className="flex items-start justify-between">
                  <FileCheck2 className="w-5 h-5 text-claude-crail" strokeWidth={1.75} />
                  <ArrowRight className="w-4 h-4 text-claude-subtle group-hover:text-claude-crail group-hover:translate-x-1 transition-all" strokeWidth={1.75} />
                </div>
                <div className="text-xs uppercase tracking-widest text-claude-crail mt-3">Test</div>
                <div className="font-serif text-lg mt-1 group-hover:text-claude-crailDark transition-colors">Mock Tests</div>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
