import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { gsap } from 'gsap';
import {
  ArrowLeft,
  FileSpreadsheet,
  Download,
  Plus,
  Pencil,
  Trash2,
  Users as UsersIcon,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { BatchAPI, UserAPI, CourseAPI } from '../services/endpoints';
import { parseUsersFromFile, downloadUserTemplate } from '../utils/userExcelImport';
import { EASE } from '../utils/animations';

const EMPTY_USER = { name: '', email: '', password: '', role: 'trainee', assignedCourses: [], status: 'active' };

export default function BatchDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [batch, setBatch] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // user edit modal
  const [editing, setEditing] = useState(null); // 'new' | user object | null
  const [form, setForm] = useState(EMPTY_USER);

  // bulk upload
  const fileInputRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const tableRef = useRef(null);

  const load = () => {
    setLoading(true);
    BatchAPI.get(id)
      .then(({ data }) => {
        setBatch(data.data.batch);
        setUsers(data.data.users || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    CourseAPI.list().then(({ data }) => setCourses(data.data || []));
  }, []);
  useEffect(load, [id]);

  useEffect(() => {
    if (!tableRef.current || loading) return;
    const rows = tableRef.current.querySelectorAll('tbody tr');
    if (!rows.length) return;
    gsap.fromTo(
      rows,
      { autoAlpha: 0, y: 8 },
      { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.03, ease: EASE.out, clearProps: 'transform,visibility' }
    );
  }, [users, loading]);

  const openNew = () => {
    setEditing('new');
    setForm({ ...EMPTY_USER, role: batch?.role || 'trainee' });
  };
  const openEdit = (u) => {
    setEditing(u);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      assignedCourses: (u.assignedCourses || []).map((c) => String(c._id || c)),
      status: u.status,
    });
  };

  const save = async () => {
    try {
      if (editing === 'new') {
        if (!form.name || !form.email) return toast.error('Name and email are required');
        await BatchAPI.addUser(id, form);
        toast.success('User added to batch');
      } else {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await UserAPI.update(editing._id, payload);
        toast.success('User updated');
      }
      setEditing(null);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const removeUser = async (u) => {
    if (!confirm(`Remove ${u.name} from this batch (deletes the user)?`)) return;
    await UserAPI.remove(u._id);
    toast.success('User removed');
    load();
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    try {
      const { users: parsed, issues } = await parseUsersFromFile(file, batch?.role);
      if (!parsed.length) {
        toast.error('No valid users found in the file');
        return;
      }
      const { data } = await BatchAPI.bulkAddUsers(id, parsed);
      const created = data.data.created.length;
      const skipped = data.data.skipped.length;
      setImportResult({
        created,
        skipped: data.data.skipped,
        defaultPassword: data.data.defaultPassword,
        issues,
      });
      toast.success(`${created} user${created === 1 ? '' : 's'} added · ${skipped} skipped`);
      load();
    } catch (err) {
      toast.error(err.message || err.response?.data?.message || 'Failed to import');
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (loading || !batch) return <Loader />;

  return (
    <>
      <PageHeader
        title={batch.name}
        subtitle={`${batch.role.charAt(0).toUpperCase() + batch.role.slice(1)} batch · ${users.length} ${users.length === 1 ? 'user' : 'users'}`}
        actions={
          <Link to="/batches" className="btn-outline inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" strokeWidth={2} /> All batches
          </Link>
        }
      />

      <div className="p-4 sm:p-8 space-y-6">
        {batch.description && (
          <div className="card p-4 text-sm text-claude-text">{batch.description}</div>
        )}

        {/* Bulk upload card */}
        <div className="card p-5 border-dashed border-2 border-claude-crail/30 bg-claude-crail/5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-claude-crail/15 text-claude-crailDark flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <div className="font-serif text-lg text-claude-text">Bulk upload users from Excel</div>
                <p className="text-xs text-claude-subtle mt-0.5 max-w-md">
                  Headers required: <code className="bg-white px-1 py-0.5 rounded text-[11px]">Name, Email, Role</code>.
                  New users land here with status <span className="badge-green">active</span> and the default password{' '}
                  <code className="bg-white px-1 py-0.5 rounded text-[11px]">Welcome@123</code>. Assign courses later via Edit.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => downloadUserTemplate(batch.role)}
                className="btn-outline text-xs inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={2} /> Template
              </button>
              <label className="btn-primary text-xs inline-flex items-center gap-1.5 cursor-pointer">
                <FileSpreadsheet className="w-3.5 h-3.5" strokeWidth={2} />
                {importing ? 'Importing...' : 'Upload Excel'}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={handleExcelUpload}
                  disabled={importing}
                />
              </label>
              <button onClick={openNew} className="btn-outline text-xs inline-flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" strokeWidth={2} /> Add one
              </button>
            </div>
          </div>
        </div>

        {importResult && (
          <div className="card p-5">
            <div className="font-serif text-lg text-claude-text">Import summary</div>
            <div className="grid sm:grid-cols-3 gap-3 mt-3 text-sm">
              <div className="p-3 rounded-md bg-green-50 border border-green-200">
                <div className="text-xs uppercase text-green-700">Created</div>
                <div className="text-2xl font-serif">{importResult.created}</div>
              </div>
              <div className="p-3 rounded-md bg-amber-50 border border-amber-200">
                <div className="text-xs uppercase text-amber-700">Skipped</div>
                <div className="text-2xl font-serif">{importResult.skipped.length}</div>
              </div>
              <div className="p-3 rounded-md bg-claude-paper border border-claude-border">
                <div className="text-xs uppercase text-claude-subtle">Default password</div>
                <div className="text-base font-mono mt-1">{importResult.defaultPassword}</div>
              </div>
            </div>
            {importResult.skipped.length > 0 && (
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-claude-subtle">Skipped rows ({importResult.skipped.length})</summary>
                <ul className="mt-2 space-y-1 text-xs">
                  {importResult.skipped.map((s, i) => (
                    <li key={i} className="text-claude-subtle">
                      <span className="text-claude-text font-medium">{s.email || s.name}</span> — {s.reason}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {importResult.issues && importResult.issues.length > 0 && (
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer text-claude-subtle">Row warnings ({importResult.issues.length})</summary>
                <ul className="mt-2 space-y-1 text-xs text-claude-subtle">
                  {importResult.issues.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </details>
            )}
          </div>
        )}

        {/* Users table */}
        {users.length === 0 ? (
          <div className="card p-12 text-center">
            <UsersIcon className="w-10 h-10 mx-auto text-claude-subtle/40" strokeWidth={1.5} />
            <div className="font-serif text-lg text-claude-text mt-3">No users in this batch yet</div>
            <p className="text-sm text-claude-subtle mt-1">
              Upload an Excel file above or add a user manually.
            </p>
          </div>
        ) : (
          <div ref={tableRef} className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-claude-paper text-xs uppercase tracking-widest text-claude-subtle">
                <tr>
                  <th className="text-left p-4">Name</th>
                  <th className="text-left p-4">Email</th>
                  <th className="text-left p-4">Role</th>
                  <th className="text-left p-4">Courses</th>
                  <th className="text-left p-4">Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t border-claude-border">
                    <td className="p-4 font-medium">{u.name}</td>
                    <td className="p-4 text-claude-subtle">{u.email}</td>
                    <td className="p-4">
                      <span className={`badge ${u.role === 'admin' ? 'badge-crail' : u.role === 'trainer' ? 'badge-manilla' : 'badge-slate'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-claude-subtle">
                      {(u.assignedCourses || []).length === 0
                        ? '—'
                        : (u.assignedCourses || []).map((c) => c.title || '—').join(', ')}
                    </td>
                    <td className="p-4">
                      {u.status === 'active'
                        ? <span className="badge-green">active</span>
                        : <span className="badge-red">inactive</span>}
                    </td>
                    <td className="p-4 flex gap-2 justify-end">
                      <button className="btn-outline text-xs inline-flex items-center gap-1" onClick={() => openEdit(u)}>
                        <Pencil className="w-3.5 h-3.5" strokeWidth={2} /> Edit
                      </button>
                      <button className="btn-danger text-xs inline-flex items-center gap-1" onClick={() => removeUser(u)}>
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={2} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add user to batch' : `Edit ${editing?.name || ''}`}
        size="lg"
        footer={
          <>
            <button className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="trainee">Trainee</option>
                <option value="trainer">Trainer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">
                {editing === 'new' ? 'Password (leave blank for Welcome@123)' : 'New password (leave blank to keep)'}
              </label>
              <input
                className="input"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editing === 'new' ? 'Welcome@123' : ''}
              />
            </div>
          </div>

          <div>
            <label className="label">Assigned courses</label>
            <div className="grid sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 rounded-md border border-claude-border bg-claude-paper">
              {courses.map((c) => (
                <label key={c._id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="accent-claude-crail"
                    checked={form.assignedCourses.includes(c._id)}
                    onChange={(e) => {
                      const set = new Set(form.assignedCourses);
                      e.target.checked ? set.add(c._id) : set.delete(c._id);
                      setForm({ ...form, assignedCourses: [...set] });
                    }}
                  />
                  <span>{c.title}</span>
                </label>
              ))}
              {courses.length === 0 && <span className="text-xs text-claude-subtle">No courses yet.</span>}
            </div>
            {editing === 'new' && (
              <p className="text-xs text-claude-subtle mt-1">
                Tip: you can also leave courses empty and assign them later by editing the user.
              </p>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
