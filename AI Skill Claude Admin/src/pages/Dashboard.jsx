import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Lightbulb, ClipboardList, FilePlus2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import { DashboardAPI } from '../services/endpoints';
import { EASE } from '../utils/animations';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const ref = useRef(null);
  useEffect(() => { DashboardAPI.admin().then(({ data }) => setStats(data.data)); }, []);

  useGSAP(
    () => {
      if (!stats) return;
      gsap.fromTo('[data-panel]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.2, ease: EASE.out, clearProps: 'transform' });
      gsap.fromTo('[data-progress-row]', { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.06, delay: 0.4, ease: EASE.out, clearProps: 'transform' });
      gsap.fromTo('[data-activity-row]', { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.04, delay: 0.55, ease: EASE.out, clearProps: 'transform' });
      gsap.fromTo('[data-quick]', { autoAlpha: 0, y: 14, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.08, delay: 0.4, ease: EASE.back, clearProps: 'transform' });
    },
    { scope: ref, dependencies: [stats] }
  );

  if (!stats) return <Loader />;
  const { totals, courseProgress, recentSubmissions, recentAttempts } = stats;

  return (
    <div ref={ref}>
      <PageHeader title="Admin Dashboard" subtitle="Platform overview" />
      <div className="p-4 sm:p-8 space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Courses" value={totals.totalCourses} />
          <StatCard label="Trainers" value={totals.totalTrainers} accent="manilla" />
          <StatCard label="Trainees" value={totals.totalTrainees} accent="slate" />
          <StatCard label="Mock tests" value={totals.totalMockTests} sub={`${totals.publishedTests} published`} accent="green" />
          <StatCard label="Tasks" value={totals.totalTasks} />
          <StatCard label="Pending review" value={totals.pendingSubmissions} accent="red" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div data-panel className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-claude-text">Course-wise progress</h2>
              <Link to="/courses" className="btn-ghost text-xs">Manage</Link>
            </div>
            <div className="space-y-3 mt-4">
              {courseProgress.length === 0 && <p className="text-sm text-claude-subtle">No data yet.</p>}
              {courseProgress.map((c) => (
                <div key={c._id} data-progress-row>
                  <div className="flex items-center justify-between text-sm">
                    <div className="font-medium text-claude-text">{c.title}</div>
                    <div className="text-claude-subtle">{Math.round(c.avgProgress || 0)}% · {c.trainees} trainees</div>
                  </div>
                  <div className="h-2 mt-1 rounded-full bg-claude-cream overflow-hidden">
                    <div data-bar className="h-full bg-claude-crail" style={{ width: `${c.avgProgress || 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div data-panel className="card p-6">
            <h2 className="font-serif text-xl text-claude-text">Recent activity</h2>
            <div className="mt-4 space-y-2 text-sm">
              {recentSubmissions.slice(0, 5).map((s) => (
                <div key={s._id} data-activity-row className="flex items-center justify-between p-2 rounded-md hover:bg-claude-paper transition-colors">
                  <div>
                    <span className="text-claude-crail">{s.traineeId?.name}</span> submitted{' '}
                    <span className="font-medium">{s.taskId?.title}</span>
                  </div>
                  <span className="text-xs text-claude-subtle">{new Date(s.submittedAt).toLocaleDateString()}</span>
                </div>
              ))}
              {recentAttempts.slice(0, 5).map((a) => (
                <div key={a._id} data-activity-row className="flex items-center justify-between p-2 rounded-md hover:bg-claude-paper transition-colors">
                  <div>
                    <span className="text-claude-crail">{a.traineeId?.name}</span> took{' '}
                    <span className="font-medium">{a.mockTestId?.title}</span>
                  </div>
                  <span className="text-xs text-claude-subtle">{a.percentage}%</span>
                </div>
              ))}
              {recentSubmissions.length === 0 && recentAttempts.length === 0 && (
                <p className="text-sm text-claude-subtle">No recent activity.</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Link to="/tasks/trainer" data-quick className="card p-5 hover:shadow-claudeLg hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex items-start justify-between">
              <Lightbulb className="w-5 h-5 text-claude-crail" strokeWidth={1.75} />
              <ArrowRight className="w-4 h-4 text-claude-subtle group-hover:text-claude-crail group-hover:translate-x-1 transition-all" strokeWidth={1.75} />
            </div>
            <div className="text-xs uppercase tracking-widest text-claude-crail mt-3">Assign</div>
            <div className="font-serif text-lg mt-1 group-hover:text-claude-crailDark transition-colors">Trainer Tasks</div>
          </Link>
          <Link to="/tasks/trainee" data-quick className="card p-5 hover:shadow-claudeLg hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex items-start justify-between">
              <ClipboardList className="w-5 h-5 text-claude-crail" strokeWidth={1.75} />
              <ArrowRight className="w-4 h-4 text-claude-subtle group-hover:text-claude-crail group-hover:translate-x-1 transition-all" strokeWidth={1.75} />
            </div>
            <div className="text-xs uppercase tracking-widest text-claude-crail mt-3">Practice</div>
            <div className="font-serif text-lg mt-1 group-hover:text-claude-crailDark transition-colors">Trainee Tasks</div>
          </Link>
          <Link to="/mock-tests/new" data-quick className="card p-5 hover:shadow-claudeLg hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex items-start justify-between">
              <FilePlus2 className="w-5 h-5 text-claude-crail" strokeWidth={1.75} />
              <ArrowRight className="w-4 h-4 text-claude-subtle group-hover:text-claude-crail group-hover:translate-x-1 transition-all" strokeWidth={1.75} />
            </div>
            <div className="text-xs uppercase tracking-widest text-claude-crail mt-3">Tests</div>
            <div className="font-serif text-lg mt-1 group-hover:text-claude-crailDark transition-colors">Create Mock Test</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
