import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Lightbulb, ClipboardList } from 'lucide-react';
import DashboardHeader from '../../components/layout/DashboardHeader';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import { DashboardAPI } from '../../services/endpoints';
import { EASE } from '../../utils/animations';

export default function TrainerDashboard() {
  const [stats, setStats] = useState(null);
  const ref = useRef(null);
  useEffect(() => { DashboardAPI.trainer().then(({ data }) => setStats(data.data)); }, []);

  useGSAP(
    () => {
      if (!stats) return;
      gsap.fromTo('[data-panel]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, delay: 0.15, ease: EASE.out, clearProps: 'transform' });
      gsap.fromTo('[data-course-row]', { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.06, delay: 0.4, ease: EASE.out, clearProps: 'transform' });
    },
    { scope: ref, dependencies: [stats] }
  );

  if (!stats) return <Loader />;
  return (
    <div ref={ref}>
      <DashboardHeader title="Trainer Dashboard" subtitle="Your teaching load and review queue" />
      <div className="p-4 sm:p-8 space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Courses" value={stats.assignedCourses.length} sub="Assigned to you" />
          <StatCard label="Teaching tasks" value={stats.tasks} sub={`${stats.completedTasks} completed`} accent="manilla" />
          <StatCard label="Submissions" value={stats.submissionCount} accent="slate" />
          <StatCard label="Pending review" value={stats.pendingReview} accent="green" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div data-panel className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-claude-text">Your courses</h2>
              <Link to="/trainer/courses" className="btn-ghost text-xs">All</Link>
            </div>
            <div className="space-y-3 mt-4">
              {stats.assignedCourses.length === 0 && <p className="text-sm text-claude-subtle">No courses assigned yet.</p>}
              {stats.assignedCourses.map((c) => (
                <div key={c._id} data-course-row className="p-3 rounded-md bg-claude-paper border border-claude-border flex items-center justify-between hover:border-claude-crail/40 hover:bg-white transition-colors">
                  <div>
                    <div className="font-medium">{c.title}</div>
                    <div className="text-xs text-claude-subtle">{c.totalHours}h · {c.level}</div>
                  </div>
                  <Link to="/trainer/courses" className="btn-outline text-xs">Open</Link>
                </div>
              ))}
            </div>
          </div>

          <div data-panel className="card p-6">
            <h2 className="font-serif text-xl text-claude-text">Quick links</h2>
            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <Link to="/trainer/tasks" className="p-4 rounded-lg bg-claude-paper border border-claude-border hover:border-claude-crail hover:-translate-y-0.5 hover:shadow-claude transition-all duration-300 group">
                <div className="flex items-start justify-between">
                  <Lightbulb className="w-5 h-5 text-claude-crail" strokeWidth={1.75} />
                  <ArrowRight className="w-4 h-4 text-claude-subtle group-hover:text-claude-crail group-hover:translate-x-1 transition-all" strokeWidth={1.75} />
                </div>
                <div className="text-xs uppercase tracking-widest text-claude-crail mt-3">Teach</div>
                <div className="font-serif text-lg mt-1 group-hover:text-claude-crailDark transition-colors">Concepts to deliver</div>
              </Link>
              <Link to="/trainer/submissions" className="p-4 rounded-lg bg-claude-paper border border-claude-border hover:border-claude-crail hover:-translate-y-0.5 hover:shadow-claude transition-all duration-300 group">
                <div className="flex items-start justify-between">
                  <ClipboardList className="w-5 h-5 text-claude-crail" strokeWidth={1.75} />
                  <ArrowRight className="w-4 h-4 text-claude-subtle group-hover:text-claude-crail group-hover:translate-x-1 transition-all" strokeWidth={1.75} />
                </div>
                <div className="text-xs uppercase tracking-widest text-claude-crail mt-3">Review</div>
                <div className="font-serif text-lg mt-1 group-hover:text-claude-crailDark transition-colors">Trainee submissions</div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
