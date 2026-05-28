import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { TaskAPI, CourseAPI, ModuleAPI, UserAPI } from '../services/endpoints';

function emptyFor(role) {
  return {
    title: '',
    description: '',
    instructions: '',
    courseId: '',
    moduleId: '',
    assignedToRole: role,
    assignedUsers: [],
    taskType: role === 'trainer' ? 'concept_delivery' : 'practice',
    difficulty: 'easy',
    dueDate: '',
  };
}

export default function Tasks() {
  const { role } = useParams(); // 'trainer' or 'trainee'
  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [modulesByCourse, setModulesByCourse] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyFor(role));

  const load = () => {
    setLoading(true);
    Promise.all([
      TaskAPI.list(),
      CourseAPI.list(),
      UserAPI.list({ role: role === 'trainer' ? 'trainer' : 'trainee' }),
    ])
      .then(([t, c, u]) => {
        setTasks((t.data.data || []).filter((x) => x.assignedToRole === role));
        setCourses(c.data.data || []);
        setUsers(u.data.data || []);
      })
      .finally(() => setLoading(false));
  };
  useEffect(load, [role]);

  useEffect(() => { setForm(emptyFor(role)); }, [role]);

  const loadModules = async (cid) => {
    if (!cid || modulesByCourse[cid]) return;
    const { data } = await ModuleAPI.byCourse(cid);
    setModulesByCourse((m) => ({ ...m, [cid]: data.data }));
  };

  const openNew = () => { setEditing('new'); setForm(emptyFor(role)); };
  const openEdit = (t) => {
    setEditing(t);
    setForm({
      title: t.title, description: t.description, instructions: t.instructions || '',
      courseId: t.courseId?._id || t.courseId || '',
      moduleId: t.moduleId?._id || t.moduleId || '',
      assignedToRole: t.assignedToRole,
      assignedUsers: (t.assignedUsers || []).map((u) => String(u._id || u)),
      taskType: t.taskType, difficulty: t.difficulty,
      dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '',
    });
    if (t.courseId?._id || t.courseId) loadModules(t.courseId?._id || t.courseId);
  };

  const save = async () => {
    if (!form.courseId) return toast.error('Pick a course');
    const payload = { ...form };
    if (!payload.dueDate) delete payload.dueDate;
    if (!payload.moduleId) delete payload.moduleId;
    try {
      if (editing === 'new') await TaskAPI.create(payload);
      else await TaskAPI.update(editing._id, payload);
      toast.success('Saved');
      setEditing(null);
      load();
    } catch (e) {
      toast.error('Failed');
    }
  };

  const remove = async (t) => {
    if (!confirm(`Delete "${t.title}"?`)) return;
    await TaskAPI.remove(t._id);
    toast.success('Deleted');
    load();
  };

  const title = role === 'trainer' ? 'Trainer Teaching Tasks' : 'Trainee Practice Tasks';
  const subtitle = role === 'trainer'
    ? 'Concepts/problems trainers will deliver'
    : 'Practice work trainees will submit';

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} actions={<button className="btn-primary inline-flex items-center gap-2" onClick={openNew}><Plus className="w-4 h-4" strokeWidth={2} /> New task</button>} />
      <div className="p-4 sm:p-8">
        {loading ? <Loader /> : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-claude-paper text-xs uppercase tracking-widest text-claude-subtle">
                <tr>
                  <th className="text-left p-4">Title</th>
                  <th className="text-left p-4">Course / Module</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-left p-4">Difficulty</th>
                  <th className="text-left p-4">Assigned</th>
                  <th className="text-left p-4">Due</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t._id} className="border-t border-claude-border">
                    <td className="p-4 font-medium">{t.title}</td>
                    <td className="p-4 text-xs text-claude-subtle">
                      {t.courseId?.title}
                      {t.moduleId?.title ? ` · ${t.moduleId.title}` : ''}
                    </td>
                    <td className="p-4"><span className="badge-slate">{t.taskType?.replace('_', ' ')}</span></td>
                    <td className="p-4 capitalize">{t.difficulty}</td>
                    <td className="p-4 text-xs">
                      {(t.assignedUsers || []).length === 0
                        ? <span className="text-claude-subtle">All</span>
                        : (t.assignedUsers || []).map((u) => u.name).join(', ')}
                    </td>
                    <td className="p-4 text-xs">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '—'}</td>
                    <td className="p-4 flex gap-2 justify-end">
                      <button className="btn-outline text-xs inline-flex items-center gap-1" onClick={() => openEdit(t)}>
                        <Pencil className="w-3.5 h-3.5" strokeWidth={2} /> Edit
                      </button>
                      <button className="btn-danger text-xs inline-flex items-center gap-1" onClick={() => remove(t)}>
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={2} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {tasks.length === 0 && (
                  <tr><td colSpan={7} className="p-8 text-center text-claude-subtle">No tasks. Create one.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? `New ${role} task` : 'Edit task'}
        size="xl"
        footer={<><button className="btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" onClick={save}>Save</button></>}
      >
        <div className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Short description</label>
            <textarea rows="2" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Instructions</label>
            <textarea rows="4" className="input" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} placeholder="Full instructions visible to the assignee" />
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Course</label>
              <select className="input" value={form.courseId} onChange={(e) => { setForm({ ...form, courseId: e.target.value, moduleId: '' }); loadModules(e.target.value); }}>
                <option value="">Select...</option>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Module (optional)</label>
              <select className="input" value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: e.target.value })} disabled={!form.courseId}>
                <option value="">—</option>
                {(modulesByCourse[form.courseId] || []).map((m) => <option key={m._id} value={m._id}>M{m.order} · {m.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Due date</label>
              <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Task type</label>
              <select className="input" value={form.taskType} onChange={(e) => setForm({ ...form, taskType: e.target.value })}>
                <option value="concept_delivery">Concept delivery</option>
                <option value="practice">Practice</option>
                <option value="coding">Coding</option>
                <option value="api_project">API project</option>
                <option value="prompt_task">Prompt task</option>
              </select>
            </div>
            <div>
              <label className="label">Difficulty</label>
              <select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Assign to specific {role}s (leave empty = all {role}s)</label>
            <div className="grid sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 rounded-md border border-claude-border bg-claude-paper">
              {users.map((u) => (
                <label key={u._id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="accent-claude-crail"
                    checked={form.assignedUsers.includes(u._id)}
                    onChange={(e) => {
                      const set = new Set(form.assignedUsers);
                      e.target.checked ? set.add(u._id) : set.delete(u._id);
                      setForm({ ...form, assignedUsers: [...set] });
                    }}
                  />
                  <span>{u.name} <span className="text-claude-subtle text-xs">· {u.email}</span></span>
                </label>
              ))}
              {users.length === 0 && <span className="text-xs text-claude-subtle">No {role}s yet.</span>}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
