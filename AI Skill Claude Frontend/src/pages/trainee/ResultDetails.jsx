import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import { TestAttemptAPI } from '../../services/endpoints';

export default function ResultDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    TestAttemptAPI.get(id).then(({ data }) => setData(data.data));
  }, [id]);

  if (!data) return <Loader />;
  const { attempt, questions } = data;

  return (
    <>
      <DashboardHeader
        title={attempt.mockTestId?.title || 'Result'}
        subtitle={attempt.mockTestId?.courseId?.title}
      />
      <div className="p-4 sm:p-8 space-y-6 max-w-4xl">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="card p-5">
            <div className="text-xs uppercase tracking-widest text-claude-subtle">Score</div>
            <div className="font-serif text-3xl mt-1 text-claude-crailDark">
              {attempt.score}
              <span className="text-claude-subtle text-base"> / {attempt.mockTestId?.totalMarks}</span>
            </div>
          </div>
          <div className="card p-5">
            <div className="text-xs uppercase tracking-widest text-claude-subtle">Percentage</div>
            <div className="font-serif text-3xl mt-1 text-claude-text">{attempt.percentage}%</div>
          </div>
          <div className="card p-5">
            <div className="text-xs uppercase tracking-widest text-claude-subtle">Status</div>
            <div className="font-serif text-xl mt-1 capitalize">{attempt.status.replace('_', ' ')}</div>
          </div>
        </div>

        <div className="space-y-3">
          {questions.map((q, i) => {
            const ans = (attempt.answers || []).find((a) => String(a.questionId) === String(q._id));
            const correct = ans?.isCorrect === true;
            const wrong = ans?.isCorrect === false;
            return (
              <div key={q._id} className={`card p-5 border-l-4 ${correct ? 'border-l-green-500' : wrong ? 'border-l-red-500' : 'border-l-claude-manilla'}`}>
                <div className="text-xs text-claude-subtle">Question {i + 1} · {q.marks} marks · awarded {ans?.awardedMarks ?? 0}</div>
                <p className="mt-1 font-serif text-lg text-claude-text">{q.questionText}</p>
                <div className="mt-3 text-sm">
                  <span className="text-claude-subtle">Your answer: </span>
                  <span className="text-claude-text whitespace-pre-wrap">{ans?.response || '—'}</span>
                </div>
                {q.questionType === 'mcq' && (
                  <div className="mt-2 text-sm">
                    <span className="text-claude-subtle">Correct: </span>
                    <span className="text-green-700">{q.correctAnswer}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
