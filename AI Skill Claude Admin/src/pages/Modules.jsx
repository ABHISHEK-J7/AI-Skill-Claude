import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { CourseAPI, ModuleAPI } from '../services/endpoints';

const EMPTY = { title: '', description: '', durationHours: 1, topics: '', order: 1 };

export default function Modules() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    CourseAPI.list().then(({ data }) => {
      setCourses(data.data);
      if (data.data.length) setCourseId(data.data[0]._id);
    });
  }, []);

  const load = () => {
    if (!courseId) return;
    setLoading(true);
    ModuleAPI.byCourse(courseId).then(({ data }) => setModules(data.data)).finally(() => setLoading(false));
  };
  useEffect(load, [courseId]);

  const openNew = () => { setEditing('new'); setForm({ ...EMPTY, order: modules.length + 1 }); };
  const openEdit = (m) => {
    setEditing(m);
    setForm({
      title: m.title, description: m.description, durationHours: m.durationHours,
      topics: (m.topics || []).join(', '), order: m.order,
    });
  };

  const save = async () => {
    const payload = {
      ...form,
      courseId,
      durationHours: Number(form.durationHours),
      order: Number(form.order),
      topics: form.topics.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing === 'new') await ModuleAPI.create(payload);
      else await ModuleAPI.update(editing._id, payload);
      toast.success('Saved');
      setEditing(null);
      load();
    } catch (e) {
      toast.error('Failed');
    }
  };

  const remove = async (m) => {
    if (!confirm(`Delete module "${m.title}"?`)) return;
    await ModuleAPI.remove(m._id);
    toast.success('Deleted');
    load();
  };

  return (
    <>
      <PageHeader title="Manage Modules" actions={<button className="btn-primary inline-flex items-center gap-2" onClick={openNew} disabled={!courseId}><Plus className="w-4 h-4" strokeWidth={2} /> New module</button>} />
      <div className="p-4 sm:p-8 space-y-5">
        <div className="card p-4 flex items-center gap-3">
          <label className="text-sm font-medium">Course:</label>
          <select className="input max-w-md" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
          </select>
        </div>

        {loading ? <Loader /> : (
          <div className="space-y-3">
            {modules.map((m) => (
              <div key={m._id} className="card p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-claude-crail text-white font-serif text-lg flex items-center justify-center shrink-0">
                  {m.order}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-serif text-lg text-claude-text">{m.title}</div>
                    <span className="badge-manilla">{m.durationHours}h</span>
                  </div>
                  <p className="text-sm text-claude-subtle mt-1">{m.description}</p>
                  {m.topics?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {m.topics.map((t) => <span key={t} className="badge-slate">{t}</span>)}
                    </div>
                  )}
                  <div className="flex justify-end gap-2 mt-3">
                    <button className="btn-outline text-xs inline-flex items-center gap-1" onClick={() => openEdit(m)}>
                      <Pencil className="w-3.5 h-3.5" strokeWidth={2} /> Edit
                    </button>
                    <button className="btn-danger text-xs inline-flex items-center gap-1" onClick={() => remove(m)}>
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {modules.length === 0 && <p className="text-sm text-claude-subtle">No modules for this course yet.</p>}
          </div>
        )}
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'New module' : 'Edit module'}
        footer={<><button className="btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" onClick={save}>Save</button></>}
      >
        <div className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows="2" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Duration (hours)</label>
              <input type="number" className="input" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: e.target.value })} />
            </div>
            <div>
              <label className="label">Order</label>
              <input type="number" className="input" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Topics (comma-separated)</label>
            <textarea rows="2" className="input" value={form.topics} onChange={(e) => setForm({ ...form, topics: e.target.value })} />
          </div>
        </div>
      </Modal>
    </>
  );
}
