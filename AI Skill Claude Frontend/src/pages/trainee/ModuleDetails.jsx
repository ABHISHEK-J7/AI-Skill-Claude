import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import { CourseAPI } from '../../services/endpoints';

export default function ModuleDetails() {
  const { courseId } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    CourseAPI.get(courseId).then(({ data }) => setData(data.data));
  }, [courseId]);

  if (!data) return <Loader />;
  const { course, modules } = data;

  return (
    <>
      <DashboardHeader title={course.title} subtitle={`${course.totalHours} hours · ${modules.length} modules`} />
      <div className="p-4 sm:p-8 space-y-6">
        <div className="card p-6" style={{ borderTop: `4px solid ${course.coverColor}` }}>
          <p className="text-claude-text">{course.description}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            {course.tools?.map((t) => <span key={t} className="badge-manilla">{t}</span>)}
          </div>
        </div>

        <div className="space-y-3">
          {modules.map((m) => (
            <div key={m._id} className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-claude-crail font-mono">MODULE {m.order}</div>
                  <div className="font-serif text-lg text-claude-text">{m.title}</div>
                </div>
                <span className="badge-crail">{m.durationHours}h</span>
              </div>
              <ul className="mt-3 grid sm:grid-cols-2 gap-1 text-sm text-claude-subtle">
                {m.topics?.map((t) => <li key={t} className="flex gap-2"><span className="text-claude-crail">·</span>{t}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div className="card p-6 bg-claude-paper">
          <h3 className="font-serif text-lg text-claude-text">Continue your work</h3>
          <div className="grid sm:grid-cols-2 gap-3 mt-3">
            <Link to="/trainee/tasks" className="btn-primary">Practice tasks for this program</Link>
            <Link to="/trainee/mock-tests" className="btn-outline">Take a mock test</Link>
          </div>
        </div>
      </div>
    </>
  );
}
