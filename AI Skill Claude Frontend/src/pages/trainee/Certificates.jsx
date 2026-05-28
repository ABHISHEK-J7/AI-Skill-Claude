import { useEffect, useState } from 'react';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import { ProgressAPI } from '../../services/endpoints';
import { useAuth } from '../../context/AuthContext';
import { PROGRAM } from '../../data/program';

export default function Certificates() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ProgressAPI.get(user._id)
      .then(({ data }) => setRows(data.data))
      .finally(() => setLoading(false));
  }, [user._id]);

  if (loading) return <Loader />;
  const earned = rows.filter((r) => r.overallProgress >= 80);
  const earnedTitles = new Set(earned.map((r) => r.courseId?.title));

  return (
    <>
      <DashboardHeader title="Certificates" subtitle="Earned by completing 80% or more of a course" />
      <div className="p-4 sm:p-8 space-y-6">
        <div className="card p-6 bg-claude-paper">
          <div className="text-xs uppercase tracking-widest text-claude-crail">Status</div>
          <div className="font-serif text-2xl text-claude-text mt-1">
            {earned.length} of {rows.length} course certificates earned
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {rows.map((r) => {
            const done = r.overallProgress >= 80;
            return (
              <div key={r._id} className={`card p-6 relative overflow-hidden ${done ? '' : 'opacity-60'}`}>
                <div className="absolute top-3 right-3">
                  {done ? <span className="badge-green">Earned</span> : <span className="badge-amber">In progress</span>}
                </div>
                <div className="text-xs uppercase tracking-widest text-claude-crail">Certificate</div>
                <h3 className="font-serif text-lg text-claude-text mt-1">{r.courseId?.title}</h3>
                <div className="mt-4 p-4 rounded-md border border-dashed border-claude-border bg-claude-cream text-center">
                  <div className="text-[10px] uppercase tracking-widest text-claude-subtle">Awarded to</div>
                  <div className="font-serif text-xl text-claude-text mt-1">{user.name}</div>
                  <div className="text-xs text-claude-subtle mt-2">
                    {done ? 'Completed via Claude + Anthropic AI Training Program' : `${r.overallProgress}% complete`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <h3 className="font-serif text-xl text-claude-text mt-6">Other certifications included with the program</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {PROGRAM.certifications.map((c) => (
              <div key={c.title} className="p-4 rounded-lg border border-claude-border bg-white">
                <div className="font-medium text-claude-text">{c.title}</div>
                <div className="text-xs text-claude-subtle mt-1">{c.blurb}</div>
                <div className="mt-2">
                  {earnedTitles.has(c.title) ? (
                    <span className="badge-green">Eligible</span>
                  ) : (
                    <span className="badge-manilla">Keep going</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
