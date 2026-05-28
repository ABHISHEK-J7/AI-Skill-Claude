import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import Empty from '../../components/common/Empty';
import { SubmissionAPI } from '../../services/endpoints';

export default function TrainerSubmissions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = () => {
    setLoading(true);
    SubmissionAPI.forTrainer()
      .then(({ data }) => setSubs(data.data))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const giveFeedback = async () => {
    try {
      await SubmissionAPI.feedback(open._id, {
        marks: marks === '' ? null : Number(marks),
        feedback,
        status: 'reviewed',
      });
      toast.success('Feedback saved');
      setOpen(null);
      setMarks('');
      setFeedback('');
      load();
    } catch {
      toast.error('Failed');
    }
  };

  if (loading) return <Loader />;
  return (
    <>
      <DashboardHeader title="Trainee Submissions" subtitle="Review & give feedback" />
      <div className="p-4 sm:p-8">
        {subs.length === 0 ? (
          <Empty title="No submissions" message="Trainees haven't submitted any tasks for your courses yet." />
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-claude-paper text-xs uppercase tracking-widest text-claude-subtle">
                <tr>
                  <th className="text-left p-4">Task</th>
                  <th className="text-left p-4">Trainee</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Submitted</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {subs.map((s) => (
                  <tr key={s._id} className="border-t border-claude-border">
                    <td className="p-4 font-medium">{s.taskId?.title}</td>
                    <td className="p-4">{s.traineeId?.name}</td>
                    <td className="p-4 capitalize">{s.status}</td>
                    <td className="p-4 text-xs text-claude-subtle">{new Date(s.submittedAt).toLocaleString()}</td>
                    <td className="p-4">
                      <button className="btn-outline text-xs" onClick={() => {
                        setOpen(s);
                        setMarks(s.marks ?? '');
                        setFeedback(s.feedback || '');
                      }}>Review</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 bg-claude-ink/50 z-40 flex items-center justify-center p-4" onClick={() => setOpen(null)}>
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-xl">{open.taskId?.title}</h3>
            <p className="text-sm text-claude-subtle">{open.traineeId?.name} · {open.traineeId?.email}</p>

            {open.answerText && (
              <div className="mt-4">
                <div className="text-xs uppercase tracking-widest text-claude-subtle">Answer</div>
                <p className="text-sm bg-claude-paper p-3 rounded-md mt-1 whitespace-pre-line">{open.answerText}</p>
              </div>
            )}
            {open.codeSnippet && (
              <div className="mt-3">
                <div className="text-xs uppercase tracking-widest text-claude-subtle">Code</div>
                <pre className="text-xs bg-claude-slate text-claude-cream p-3 rounded-md mt-1 overflow-x-auto">{open.codeSnippet}</pre>
              </div>
            )}
            {open.githubLink && (
              <div className="mt-3 text-sm">
                <span className="text-claude-subtle">GitHub: </span>
                <a className="text-claude-crail underline" href={open.githubLink} target="_blank" rel="noreferrer">{open.githubLink}</a>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 mt-5">
              <div>
                <label className="label">Marks</label>
                <input className="input" type="number" value={marks} onChange={(e) => setMarks(e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="label">Feedback</label>
                <textarea rows="3" className="input" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button className="btn-outline" onClick={() => setOpen(null)}>Close</button>
              <button className="btn-primary" onClick={giveFeedback}>Save & mark reviewed</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
