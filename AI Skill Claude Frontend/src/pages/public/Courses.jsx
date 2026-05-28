import { useEffect, useState } from 'react';
import { CourseAPI, ModuleAPI } from '../../services/endpoints';
import Loader from '../../components/common/Loader';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);
  const [modules, setModules] = useState({});

  useEffect(() => {
    CourseAPI.list()
      .then(({ data }) => setCourses(data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const toggle = async (course) => {
    setOpen(open === course._id ? null : course._id);
    if (!modules[course._id]) {
      const { data } = await ModuleAPI.byCourse(course._id);
      setModules((m) => ({ ...m, [course._id]: data.data }));
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-xs uppercase tracking-widest text-claude-crail">Curriculum</div>
      <h1 className="font-serif text-4xl text-claude-text mt-1">Courses & Modules</h1>
      <p className="text-claude-subtle mt-2">Click any course to see its modules and topics.</p>

      <div className="space-y-4 mt-8">
        {courses.map((c) => (
          <div key={c._id} className="card overflow-hidden">
            <button
              onClick={() => toggle(c)}
              className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-claude-paper"
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-serif text-lg shrink-0"
                  style={{ background: c.coverColor }}
                >
                  {c.title.charAt(0)}
                </div>
                <div>
                  <div className="font-serif text-lg text-claude-text">{c.title}</div>
                  <p className="text-sm text-claude-subtle mt-0.5 max-w-2xl">{c.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="badge-crail">{c.totalHours} hours</span>
                    <span className="badge-manilla capitalize">{c.level}</span>
                    {c.tools?.slice(0, 3).map((t) => (
                      <span key={t} className="badge-slate">{t}</span>
                    ))}
                  </div>
                </div>
              </div>
              <span className="text-claude-subtle text-2xl">{open === c._id ? '–' : '+'}</span>
            </button>

            {open === c._id && (
              <div className="border-t border-claude-border bg-claude-paper p-5 space-y-3">
                {(modules[c._id] || []).map((m) => (
                  <div key={m._id} className="bg-white rounded-lg border border-claude-border p-4">
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-claude-text">
                        <span className="text-claude-crail mr-2">M{m.order}</span>
                        {m.title}
                      </div>
                      <span className="badge-manilla">{m.durationHours}h</span>
                    </div>
                    {m.topics?.length > 0 && (
                      <ul className="mt-2 grid sm:grid-cols-2 gap-1 text-sm text-claude-subtle">
                        {m.topics.map((t) => (
                          <li key={t} className="flex gap-2"><span className="text-claude-crail">·</span>{t}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
