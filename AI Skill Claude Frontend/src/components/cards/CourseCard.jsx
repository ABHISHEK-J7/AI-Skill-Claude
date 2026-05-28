import { Link } from 'react-router-dom';

export default function CourseCard({ course, modulesCount = 0, progress = null, to }) {
  const color = course.coverColor || '#D97757';
  return (
    <Link
      to={to || '#'}
      className="card overflow-hidden hover:shadow-claudeLg hover:-translate-y-1 transition-all duration-300 group block"
    >
      <div
        className="h-24 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color} 0%, ${color}CC 60%, #262625 100%)`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute top-3 right-3 badge bg-white/20 text-white backdrop-blur">
          {course.level}
        </div>
        <div className="absolute bottom-3 left-4 text-white/90 text-xs uppercase tracking-widest">
          {course.totalHours} hours · {modulesCount} modules
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-serif text-lg text-claude-text group-hover:text-claude-crailDark transition">
          {course.title}
        </h3>
        <p className="text-sm text-claude-subtle mt-1 line-clamp-2">{course.description}</p>
        {Array.isArray(course.tools) && course.tools.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {course.tools.slice(0, 4).map((t) => (
              <span key={t} className="badge-manilla">{t}</span>
            ))}
          </div>
        )}
        {progress !== null && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-claude-subtle mb-1">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-claude-cream overflow-hidden">
              <div
                className="h-full rounded-full bg-claude-crail transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
