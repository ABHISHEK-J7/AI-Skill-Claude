import { useEffect, useState } from 'react';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import { ProgressAPI } from '../../services/endpoints';
import { useAuth } from '../../context/AuthContext';

export default function Progress() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ProgressAPI.get(user._id)
      .then(({ data }) => setRows(data.data))
      .finally(() => setLoading(false));
  }, [user._id]);

  if (loading) return <Loader />;
  const overall = rows.length ? Math.round(rows.reduce((s, r) => s + r.overallProgress, 0) / rows.length) : 0;

  return (
    <>
      <DashboardHeader title="My Progress" subtitle="Track completion across all courses" />
      <div className="p-4 sm:p-8 space-y-6">
        <div className="card p-6">
          <div className="text-xs uppercase tracking-widest text-claude-crail">Overall</div>
          <div className="font-serif text-4xl text-claude-text mt-1">{overall}%</div>
          <div className="h-3 mt-3 rounded-full bg-claude-cream overflow-hidden">
            <div className="h-full bg-claude-crail" style={{ width: `${overall}%` }} />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {rows.map((r) => (
            <div key={r._id} className="card p-5">
              <div className="font-serif text-lg text-claude-text">{r.courseId?.title}</div>
              <div className="flex items-center justify-between mt-3 text-sm">
                <div className="text-claude-subtle">Completion</div>
                <div className="font-semibold">{r.overallProgress}%</div>
              </div>
              <div className="h-2 mt-1 rounded-full bg-claude-cream overflow-hidden">
                <div className="h-full bg-claude-crail" style={{ width: `${r.overallProgress}%` }} />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="bg-claude-paper rounded-md py-2">
                  <div className="text-base font-semibold">{r.completedTasks?.length || 0}</div>
                  <div className="text-xs text-claude-subtle">tasks</div>
                </div>
                <div className="bg-claude-paper rounded-md py-2">
                  <div className="text-base font-semibold">{r.mockTestsCompleted?.length || 0}</div>
                  <div className="text-xs text-claude-subtle">tests</div>
                </div>
                <div className="bg-claude-paper rounded-md py-2">
                  <div className="text-base font-semibold">{r.completedModules?.length || 0}</div>
                  <div className="text-xs text-claude-subtle">modules</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
