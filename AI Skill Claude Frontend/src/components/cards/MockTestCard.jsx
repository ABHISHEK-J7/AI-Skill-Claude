import { Link } from 'react-router-dom';

export default function MockTestCard({ test, attempt, to }) {
  return (
    <div className="card p-5 flex flex-col hover:-translate-y-1 hover:shadow-claudeLg transition-all duration-300">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-serif text-lg text-claude-text">{test.title}</h3>
        {test.isPublished ? (
          <span className="badge-green">Published</span>
        ) : (
          <span className="badge-amber">Draft</span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5 mt-2">
        {test.courseId?.title && <span className="badge-crail">{test.courseId.title}</span>}
        {test.moduleId?.title && <span className="badge-manilla">{test.moduleId.title}</span>}
      </div>
      <p className="text-sm text-claude-subtle mt-2 line-clamp-2">{test.description}</p>

      <div className="grid grid-cols-3 gap-3 mt-4 text-center">
        <div className="bg-claude-paper rounded-md py-2">
          <div className="text-lg font-semibold text-claude-text">{test.durationMinutes}m</div>
          <div className="text-xs text-claude-subtle">duration</div>
        </div>
        <div className="bg-claude-paper rounded-md py-2">
          <div className="text-lg font-semibold text-claude-text">{test.totalMarks}</div>
          <div className="text-xs text-claude-subtle">marks</div>
        </div>
        <div className="bg-claude-paper rounded-md py-2">
          <div className="text-lg font-semibold text-claude-text">{test.questionCount ?? '—'}</div>
          <div className="text-xs text-claude-subtle">questions</div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between pt-3 border-t border-claude-border">
        {attempt ? (
          <span className="text-xs text-claude-subtle">
            Last score: <span className="text-claude-text font-semibold">{attempt.score}</span> ({attempt.percentage}%)
          </span>
        ) : (
          <span className="text-xs text-claude-subtle">Not attempted</span>
        )}
        <Link to={to || '#'} className="btn-primary text-xs px-3 py-1.5">
          {attempt ? 'Re-attempt' : 'Start Test'}
        </Link>
      </div>
    </div>
  );
}
