import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import Empty from '../../components/common/Empty';
import { TaskAPI } from '../../services/endpoints';

export default function TrainerTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openTask, setOpenTask] = useState(null);
  const [notes, setNotes] = useState('');

  const load = () => {
    setLoading(true);
    TaskAPI.trainer()
      .then(({ data }) => setTasks(data.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const submitCompletion = async () => {
    try {
      await TaskAPI.markComplete(openTask._id, { completionNotes: notes });
      toast.success('Marked as completed');
      setOpenTask(null);
      setNotes('');
      load();
    } catch (e) {
      toast.error('Failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <DashboardHeader title="Concepts / Problems to Deliver" subtitle="Sessions assigned to you" />
      <div className="p-4 sm:p-8">
        {tasks.length === 0 ? (
          <Empty title="No teaching tasks yet" message="Admin hasn't assigned any sessions to you." />
        ) : (
          <div className="grid lg:grid-cols-2 gap-4">
            {tasks.map((t) => {
              const isDone = t.status === 'completed';
              return (
                <div key={t._id} className={`card p-5 ${isDone ? 'opacity-70' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg text-claude-text">{t.title}</h3>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {t.courseId?.title && <span className="badge-crail">{t.courseId.title}</span>}
                        {t.moduleId?.title && <span className="badge-manilla">{t.moduleId.title}</span>}
                      </div>
                    </div>
                    {isDone ? <span className="badge-green">Delivered</span> : <span className="badge-amber">Pending</span>}
                  </div>
                  <p className="text-sm text-claude-text mt-3 whitespace-pre-line">{t.instructions}</p>
                  {t.moduleId?.topics?.length > 0 && (
                    <div className="mt-3 p-3 rounded-md bg-claude-paper border border-claude-border">
                      <div className="text-xs uppercase tracking-widest text-claude-subtle">Suggested points (2-3)</div>
                      <ul className="text-sm text-claude-text mt-1 space-y-0.5">
                        {t.moduleId.topics.slice(0, 3).map((p) => (
                          <li key={p}>• {p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {t.completionNotes && (
                    <div className="mt-3 p-3 rounded-md bg-green-50 border border-green-200 text-sm">
                      <div className="text-xs uppercase tracking-widest text-green-700">Your notes</div>
                      <div className="text-claude-text mt-1">{t.completionNotes}</div>
                    </div>
                  )}
                  <div className="mt-4 flex justify-between items-center pt-3 border-t border-claude-border">
                    <span className="text-xs text-claude-subtle">
                      {t.dueDate ? `Due ${new Date(t.dueDate).toLocaleDateString()}` : 'No due date'}
                    </span>
                    {!isDone && (
                      <button className="btn-primary text-sm" onClick={() => { setOpenTask(t); setNotes(t.completionNotes || ''); }}>
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {openTask && (
        <div className="fixed inset-0 bg-claude-ink/50 z-40 flex items-center justify-center p-4" onClick={() => setOpenTask(null)}>
          <div className="bg-white rounded-xl max-w-lg w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-xl">Session completion</h3>
            <p className="text-sm text-claude-subtle mt-1">{openTask.title}</p>
            <label className="label mt-4">Notes / resources for trainees</label>
            <textarea rows="5" className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Key takeaways, references, links..." />
            <div className="flex justify-end gap-2 mt-4">
              <button className="btn-outline" onClick={() => setOpenTask(null)}>Cancel</button>
              <button className="btn-primary" onClick={submitCompletion}>Mark completed</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
