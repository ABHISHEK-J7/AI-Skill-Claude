import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { gsap } from 'gsap';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import { MockTestAPI } from '../services/endpoints';
import { EASE } from '../utils/animations';

export default function MockTests() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const tableRef = useRef(null);

  const load = () => {
    setLoading(true);
    MockTestAPI.list().then(({ data }) => setTests(data.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  useEffect(() => {
    if (!tableRef.current || loading) return;
    const rows = tableRef.current.querySelectorAll('tbody tr');
    if (!rows.length) return;
    gsap.fromTo(rows, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.04, ease: EASE.out });
  }, [tests, loading]);

  const togglePublish = async (t) => {
    await MockTestAPI.togglePublish(t._id, !t.isPublished);
    toast.success(!t.isPublished ? 'Published' : 'Unpublished');
    load();
  };
  const remove = async (t) => {
    if (!confirm(`Delete "${t.title}"?`)) return;
    await MockTestAPI.remove(t._id);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;
  return (
    <>
      <PageHeader title="Manage Mock Tests" actions={<Link to="/mock-tests/new" className="btn-primary inline-flex items-center gap-2"><Plus className="w-4 h-4" strokeWidth={2} /> Create test</Link>} />
      <div className="p-4 sm:p-8">
        <div ref={tableRef} className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-claude-paper text-xs uppercase tracking-widest text-claude-subtle">
              <tr>
                <th className="text-left p-4">Title</th>
                <th className="text-left p-4">Course / Module</th>
                <th className="text-left p-4">Duration</th>
                <th className="text-left p-4">Questions</th>
                <th className="text-left p-4">Total marks</th>
                <th className="text-left p-4">Visibility</th>
                <th className="text-left p-4">Published</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {tests.map((t) => (
                <tr key={t._id} className="border-t border-claude-border">
                  <td className="p-4 font-medium">{t.title}</td>
                  <td className="p-4 text-xs text-claude-subtle">
                    {t.courseId?.title}{t.moduleId?.title ? ` · ${t.moduleId.title}` : ''}
                  </td>
                  <td className="p-4">{t.durationMinutes}m</td>
                  <td className="p-4">{t.questionCount}</td>
                  <td className="p-4">{t.totalMarks}</td>
                  <td className="p-4 text-xs">
                    <span className={`badge ${t.visibility === 'trainer_visible' ? 'badge-manilla' : 'badge-crail'}`}>
                      {t.visibility.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4">
                    {t.isPublished ? <span className="badge-green">published</span> : <span className="badge-amber">draft</span>}
                  </td>
                  <td className="p-4 flex gap-2 justify-end">
                    <Link to={`/mock-tests/${t._id}/edit`} className="btn-outline text-xs inline-flex items-center gap-1">
                      <Pencil className="w-3.5 h-3.5" strokeWidth={2} /> Edit
                    </Link>
                    <button className="btn-outline text-xs inline-flex items-center gap-1" onClick={() => togglePublish(t)}>
                      {t.isPublished
                        ? <><EyeOff className="w-3.5 h-3.5" strokeWidth={2} /> Unpublish</>
                        : <><Eye className="w-3.5 h-3.5" strokeWidth={2} /> Publish</>}
                    </button>
                    <button className="btn-danger text-xs inline-flex items-center gap-1" onClick={() => remove(t)}>
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {tests.length === 0 && (
                <tr><td colSpan={8} className="p-8 text-center text-claude-subtle">No mock tests yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
