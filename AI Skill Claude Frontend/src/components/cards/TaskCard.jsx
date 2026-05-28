import { Link } from 'react-router-dom';

const DIFF_COLORS = { easy: 'bg-green-100 text-green-800', medium: 'bg-amber-100 text-amber-800', hard: 'bg-red-100 text-red-800' };

export default function TaskCard({ task, action }) {
  return (
    <div className="card p-5 flex flex-col hover:-translate-y-1 hover:shadow-claudeLg transition-all duration-300">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-serif text-lg text-claude-text">{task.title}</h3>
        <span className={`badge ${DIFF_COLORS[task.difficulty] || 'bg-gray-100 text-gray-700'}`}>
          {task.difficulty}
        </span>
      </div>
      <p className="text-sm text-claude-subtle mt-1 line-clamp-3">{task.description || task.instructions}</p>

      <div className="flex flex-wrap gap-1.5 mt-3 text-xs">
        {task.courseId?.title && <span className="badge-crail">{task.courseId.title}</span>}
        {task.moduleId?.title && <span className="badge-manilla">{task.moduleId.title}</span>}
        <span className="badge-slate">{task.taskType?.replace('_', ' ')}</span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-claude-border">
        <div className="text-xs text-claude-subtle">
          {task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}
        </div>
        {action || (
          <Link to={`./${task._id}`} className="btn-primary text-xs px-3 py-1.5">Open</Link>
        )}
      </div>
    </div>
  );
}
