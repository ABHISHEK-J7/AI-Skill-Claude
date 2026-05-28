import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { gsap } from 'gsap';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { CourseAPI } from '../services/endpoints';
import { EASE } from '../utils/animations';

const EMPTY = { title: '', description: '', totalHours: 0, level: 'beginner', tools: '', prerequisites: '', coverColor: '#D97757', status: 'published' };

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const gridRef = useRef(null);

  const load = () => {
    setLoading(true);
    CourseAPI.list().then(({ data }) => setCourses(data.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  useEffect(() => {
    if (!gridRef.current || loading) return;
    const cards = gridRef.current.querySelectorAll('[data-course]');
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { autoAlpha: 0, y: 20, scale: 0.96 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.07, ease: EASE.out }
    );
  }, [courses, loading]);

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      title: c.title, description: c.description, totalHours: c.totalHours,
      level: c.level, tools: (c.tools || []).join(', '),
      prerequisites: (c.prerequisites || []).join(', '),
      coverColor: c.coverColor, status: c.status,
    });
  };
  const openNew = () => { setEditing('new'); setForm(EMPTY); };

  const save = async () => {
    const payload = {
      ...form,
      totalHours: Number(form.totalHours),
      tools: form.tools.split(',').map((s) => s.trim()).filter(Boolean),
      prerequisites: form.prerequisites.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing === 'new') {
        await CourseAPI.create(payload);
        toast.success('Course created');
      } else {
        await CourseAPI.update(editing._id, payload);
        toast.success('Course updated');
      }
      setEditing(null);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const remove = async (c) => {
    if (!confirm(`Delete "${c.title}" and all its modules?`)) return;
    await CourseAPI.remove(c._id);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;
  return (
    <>
      <PageHeader title="Manage Courses" actions={<button className="btn-primary inline-flex items-center gap-2" onClick={openNew}><Plus className="w-4 h-4" strokeWidth={2} /> New course</button>} />
      <div ref={gridRef} className="p-4 sm:p-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => (
          <div key={c._id} data-course className="card overflow-hidden hover:-translate-y-1 hover:shadow-claudeLg transition-all duration-300">
            <div className="h-20" style={{ background: `linear-gradient(135deg, ${c.coverColor}, #262625)` }} />
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-lg text-claude-text">{c.title}</h3>
                <span className="badge-manilla capitalize">{c.level}</span>
              </div>
              <p className="text-sm text-claude-subtle mt-1 line-clamp-2">{c.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <span className="badge-crail">{c.totalHours}h</span>
                <span className={`badge ${c.status === 'published' ? 'badge-green' : 'badge-amber'}`}>{c.status}</span>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button className="btn-outline text-xs inline-flex items-center gap-1" onClick={() => openEdit(c)}>
                  <Pencil className="w-3.5 h-3.5" strokeWidth={2} /> Edit
                </button>
                <button className="btn-danger text-xs inline-flex items-center gap-1" onClick={() => remove(c)}>
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={2} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'New course' : `Edit course`}
        footer={
          <>
            <button className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows="3" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Total hours</label>
              <input type="number" className="input" value={form.totalHours} onChange={(e) => setForm({ ...form, totalHours: e.target.value })} />
            </div>
            <div>
              <label className="label">Level</label>
              <select className="input" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="label">Cover color</label>
              <input type="color" className="input h-10 p-1" value={form.coverColor} onChange={(e) => setForm({ ...form, coverColor: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Tools (comma-separated)</label>
            <input className="input" value={form.tools} onChange={(e) => setForm({ ...form, tools: e.target.value })} />
          </div>
          <div>
            <label className="label">Prerequisites (comma-separated)</label>
            <input className="input" value={form.prerequisites} onChange={(e) => setForm({ ...form, prerequisites: e.target.value })} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      </Modal>
    </>
  );
}
