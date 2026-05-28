import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import { TaskAPI, SubmissionAPI } from '../../services/endpoints';

export default function SubmitTask() {
  const { id } = useParams();
  const nav = useNavigate();
  const [task, setTask] = useState(null);
  const [form, setForm] = useState({ answerText: '', codeSnippet: '', githubLink: '', fileUrl: '' });
  const [existing, setExisting] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    TaskAPI.get(id).then(({ data }) => setTask(data.data));
    SubmissionAPI.mine().then(({ data }) => {
      const found = (data.data || []).find((s) => String(s.taskId?._id || s.taskId) === id);
      if (found) {
        setExisting(found);
        setForm({
          answerText: found.answerText || '',
          codeSnippet: found.codeSnippet || '',
          githubLink: found.githubLink || '',
          fileUrl: found.fileUrl || '',
        });
      }
    });
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await SubmissionAPI.create({ taskId: id, ...form });
      toast.success('Submitted!');
      nav('/trainee/tasks');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSaving(false);
    }
  };

  if (!task) return <Loader />;

  return (
    <>
      <DashboardHeader title={task.title} subtitle={task.courseId?.title} />
      <div className="p-4 sm:p-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="badge-crail">{task.taskType?.replace('_', ' ')}</span>
              <span className="badge-manilla capitalize">{task.difficulty}</span>
              {task.dueDate && <span className="badge-slate">Due {new Date(task.dueDate).toLocaleDateString()}</span>}
            </div>
            <h2 className="font-serif text-xl text-claude-text">Instructions</h2>
            <p className="text-sm text-claude-text whitespace-pre-line mt-2">{task.instructions || task.description}</p>
            {task.resources?.length > 0 && (
              <div className="mt-4">
                <div className="text-xs uppercase tracking-widest text-claude-subtle">Resources</div>
                <ul className="mt-2 space-y-1">
                  {task.resources.map((r) => (
                    <li key={r.url}><a className="text-claude-crail underline" href={r.url} target="_blank" rel="noreferrer">{r.title || r.url}</a></li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <form onSubmit={submit} className="card p-6 space-y-4">
            <h3 className="font-serif text-lg text-claude-text">Your Submission</h3>
            <div>
              <label className="label">Answer / Notes</label>
              <textarea
                rows="4"
                className="input"
                value={form.answerText}
                onChange={(e) => setForm({ ...form, answerText: e.target.value })}
                placeholder="Describe your approach..."
              />
            </div>
            <div>
              <label className="label">Code snippet</label>
              <textarea
                rows="6"
                className="input font-mono text-xs"
                value={form.codeSnippet}
                onChange={(e) => setForm({ ...form, codeSnippet: e.target.value })}
                placeholder="// paste code here..."
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="label">GitHub link</label>
                <input className="input" value={form.githubLink} onChange={(e) => setForm({ ...form, githubLink: e.target.value })} placeholder="https://github.com/..." />
              </div>
              <div>
                <label className="label">File URL (optional)</label>
                <input className="input" value={form.fileUrl} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} placeholder="https://..." />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Link to="/trainee/tasks" className="btn-outline">Cancel</Link>
              <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : existing ? 'Update submission' : 'Submit'}</button>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          {existing && (
            <div className="card p-5">
              <div className="text-xs uppercase tracking-widest text-claude-crail">Status</div>
              <div className="mt-1 font-serif text-lg capitalize text-claude-text">{existing.status}</div>
              {existing.marks !== null && existing.marks !== undefined && (
                <div className="mt-3 p-3 bg-claude-paper rounded-md">
                  <div className="text-xs text-claude-subtle">Marks</div>
                  <div className="text-2xl font-serif text-claude-crail">{existing.marks}</div>
                </div>
              )}
              {existing.feedback && (
                <div className="mt-3 p-3 bg-claude-paper rounded-md">
                  <div className="text-xs text-claude-subtle">Feedback</div>
                  <div className="text-sm text-claude-text mt-1">{existing.feedback}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
