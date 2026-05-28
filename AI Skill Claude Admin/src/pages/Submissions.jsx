import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { gsap } from 'gsap';
import { Eye } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { SubmissionAPI } from '../services/endpoints';
import { EASE } from '../utils/animations';

export default function Submissions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');
  const [filter, setFilter] = useState('all');
  const tableRef = useRef(null);

  const load = () => {
    setLoading(true);
    SubmissionAPI.all()
      .then(({ data }) => setSubs(data.data))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  useEffect(() => {
    if (!tableRef.current || loading) return;
    const rows = tableRef.current.querySelectorAll('tbody tr');
    if (!rows.length) return;
    gsap.fromTo(rows, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.03, ease: EASE.out });
  }, [subs, loading, filter]);

  const save = async () => {
    try {
      await SubmissionAPI.feedback(open._id, {
        marks: marks === '' ? null : Number(marks),
        feedback,
        status: 'reviewed',
      });
      toast.success('Reviewed');
      setOpen(null);
      load();
    } catch { toast.error('Failed'); }
  };

  const filtered = filter === 'all' ? subs : subs.filter((s) => s.status === filter);

  if (loading) return <Loader />;
  return (
    <>
      <PageHeader title="All Submissions" subtitle="Trainee task submissions across the platform" />
      <div className="p-4 sm:p-8">
        <div className="flex gap-2 mb-4">
          {['all', 'submitted', 'reviewed', 'rejected'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-sm capitalize ${filter === f ? 'bg-claude-crail text-white' : 'bg-white border border-claude-border'}`}>
              {f}
            </button>
          ))}
        </div>

        <div ref={tableRef} className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-claude-paper text-xs uppercase tracking-widest text-claude-subtle">
              <tr>
                <th className="text-left p-4">Task</th>
                <th className="text-left p-4">Trainee</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Marks</th>
                <th className="text-left p-4">Submitted</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s._id} className="border-t border-claude-border">
                  <td className="p-4 font-medium">{s.taskId?.title || '—'}</td>
                  <td className="p-4">{s.traineeId?.name}</td>
                  <td className="p-4">
                    <span className={`badge ${s.status === 'reviewed' ? 'badge-green' : s.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="p-4">{s.marks ?? '—'}</td>
                  <td className="p-4 text-xs text-claude-subtle">{new Date(s.submittedAt).toLocaleString()}</td>
                  <td className="p-4 text-right">
                    <button className="btn-outline text-xs inline-flex items-center gap-1" onClick={() => { setOpen(s); setMarks(s.marks ?? ''); setFeedback(s.feedback || ''); }}>
                      <Eye className="w-3.5 h-3.5" strokeWidth={2} /> Review
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-claude-subtle">No submissions.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.taskId?.title || 'Submission'}
        size="xl"
        footer={<><button className="btn-outline" onClick={() => setOpen(null)}>Close</button><button className="btn-primary" onClick={save}>Save review</button></>}
      >
        {open && (
          <div className="space-y-3">
            <div className="text-sm text-claude-subtle">By {open.traineeId?.name} · {new Date(open.submittedAt).toLocaleString()}</div>
            {open.answerText && (
              <div>
                <div className="text-xs uppercase tracking-widest text-claude-subtle">Answer</div>
                <p className="text-sm bg-claude-paper p-3 rounded-md mt-1 whitespace-pre-line">{open.answerText}</p>
              </div>
            )}
            {open.codeSnippet && (
              <div>
                <div className="text-xs uppercase tracking-widest text-claude-subtle">Code</div>
                <pre className="text-xs bg-claude-slate text-claude-cream p-3 rounded-md mt-1 overflow-x-auto">{open.codeSnippet}</pre>
              </div>
            )}
            {open.githubLink && (
              <div className="text-sm"><span className="text-claude-subtle">GitHub: </span>
                <a className="text-claude-crail underline" href={open.githubLink} target="_blank" rel="noreferrer">{open.githubLink}</a>
              </div>
            )}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-claude-border">
              <div>
                <label className="label">Marks</label>
                <input className="input" type="number" value={marks} onChange={(e) => setMarks(e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="label">Feedback</label>
                <textarea rows="3" className="input" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
