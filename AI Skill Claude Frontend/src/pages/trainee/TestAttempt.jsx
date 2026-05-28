import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Timer, FileCheck2, Shuffle } from 'lucide-react';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import { TestAttemptAPI, MockTestAPI } from '../../services/endpoints';

const COUNT_OPTIONS = [15, 30, 60];

export default function TestAttempt() {
  const { id } = useParams();
  const nav = useNavigate();

  // Pre-start state
  const [preview, setPreview] = useState(null); // { test, availableQuestions }
  const [previewLoading, setPreviewLoading] = useState(true);

  // Live attempt state
  const [test, setTest] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  useEffect(() => {
    setPreviewLoading(true);
    MockTestAPI.get(id)
      .then(({ data }) => setPreview({ test: data.data.test, availableQuestions: data.data.questionCount ?? data.data.questions?.length ?? 0 }))
      .catch(() => toast.error('Could not load test'))
      .finally(() => setPreviewLoading(false));
  }, [id]);

  const beginTest = async (count) => {
    setStarting(true);
    try {
      const { data } = await TestAttemptAPI.start(id, count);
      setTest(data.data.test);
      setAttempt(data.data.attempt);
      setQuestions(data.data.questions);
      setSecondsLeft((data.data.test.durationMinutes || 30) * 60);
      if (data.data.resumed) toast.success('Resuming your in-progress attempt');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not start test');
    } finally {
      setStarting(false);
    }
  };

  useEffect(() => {
    if (!secondsLeft) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1 && !submittedRef.current) {
          clearInterval(t);
          submit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft > 0]);

  const submit = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const payload = {
        attemptId: attempt._id,
        answers: questions.map((q) => ({ questionId: q._id, response: answers[q._id] || '' })),
      };
      const { data } = await TestAttemptAPI.submit(payload);
      toast.success('Submitted!');
      nav(`/trainee/results/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  // ----- PRE-START: count picker -----
  if (!attempt) {
    if (previewLoading) return <Loader />;
    if (!preview) return null;

    const { test: t, availableQuestions } = preview;

    return (
      <>
        <DashboardHeader title={t.title} subtitle={t.courseId?.title} />
        <div className="p-4 sm:p-8 max-w-3xl mx-auto w-full">
          <div className="card p-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-claude-crail/15 text-claude-crailDark flex items-center justify-center shrink-0">
                <Shuffle className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-serif text-2xl text-claude-text">Pick how many questions</h2>
                <p className="text-sm text-claude-subtle mt-1">
                  We'll randomly choose this many from the question pool. The timer starts as soon as you begin.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-6">
              {COUNT_OPTIONS.map((c) => {
                const willGet = Math.min(c, availableQuestions);
                const insufficient = c > availableQuestions;
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={starting || availableQuestions === 0}
                    onClick={() => beginTest(c)}
                    className="group relative card p-5 text-left hover:-translate-y-1 hover:shadow-claudeLg transition-all duration-300 border-2 hover:border-claude-crail/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    <div className="text-xs uppercase tracking-widest text-claude-crail">Quick set</div>
                    <div className="font-serif text-4xl text-claude-text mt-1 group-hover:text-claude-crailDark transition-colors">
                      {c}
                    </div>
                    <div className="text-xs text-claude-subtle mt-1">
                      {insufficient ? `Only ${willGet} available` : `${willGet} questions`}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-claude-border">
              <div className="flex items-center gap-2 text-sm">
                <Timer className="w-4 h-4 text-claude-crail" strokeWidth={1.75} />
                <span><span className="font-semibold">{t.durationMinutes}m</span> total time</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <FileCheck2 className="w-4 h-4 text-claude-crail" strokeWidth={1.75} />
                <span><span className="font-semibold">{availableQuestions}</span> in the pool</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Shuffle className="w-4 h-4 text-claude-crail" strokeWidth={1.75} />
                <span>Random order each attempt</span>
              </div>
            </div>

            {availableQuestions === 0 && (
              <div className="mt-6 p-4 rounded-md bg-amber-50 border border-amber-200 text-sm text-amber-800">
                This test doesn't have any questions yet. Ask your admin to upload some.
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  // ----- LIVE TEST -----
  if (!test) return <Loader />;

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <>
      <DashboardHeader title={test.title} subtitle={test.courseId?.title} />
      <div className="p-4 sm:p-8 max-w-4xl mx-auto w-full">
        <div className="card p-4 mb-5 flex items-center justify-between sticky top-0 z-10">
          <div className="text-sm">
            <span className="text-claude-subtle">Questions:</span>{' '}
            <span className="font-semibold">{questions.length}</span>{' '}
            <span className="ml-3 text-claude-subtle">Total marks:</span>{' '}
            <span className="font-semibold">{attempt.totalMarks}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 font-mono text-lg text-claude-crailDark bg-claude-crail/10 px-3 py-1.5 rounded-md border border-claude-crail/30">
              <Timer className="w-4 h-4" strokeWidth={2} />
              {mm}:{ss}
            </div>
            <button onClick={submit} disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={q._id} className="card p-6">
              <div className="text-xs uppercase tracking-widest text-claude-crail">Question {i + 1} · {q.marks} marks</div>
              <p className="mt-2 font-serif text-lg text-claude-text">{q.questionText}</p>

              {q.questionType === 'mcq' ? (
                <div className="mt-4 space-y-2">
                  {q.options.map((opt) => (
                    <label key={opt} className={`flex items-center gap-3 p-3 rounded-md border cursor-pointer transition ${
                      answers[q._id] === opt
                        ? 'border-claude-crail bg-claude-crail/5'
                        : 'border-claude-border bg-white hover:bg-claude-paper'
                    }`}>
                      <input
                        type="radio"
                        name={q._id}
                        value={opt}
                        checked={answers[q._id] === opt}
                        onChange={() => setAnswers({ ...answers, [q._id]: opt })}
                        className="accent-claude-crail"
                      />
                      <span className="text-sm text-claude-text">{opt}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <textarea
                  rows={q.questionType === 'coding' ? 8 : 4}
                  className={`input mt-4 ${q.questionType === 'coding' ? 'font-mono text-xs' : ''}`}
                  value={answers[q._id] || ''}
                  onChange={(e) => setAnswers({ ...answers, [q._id]: e.target.value })}
                  placeholder={q.questionType === 'coding' ? '// your code here' : 'Type your answer...'}
                />
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={submit} disabled={submitting} className="btn-primary px-6 py-3 text-base">
            {submitting ? 'Submitting...' : 'Submit Test'}
          </button>
        </div>
      </div>
    </>
  );
}
