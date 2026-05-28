import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { gsap } from 'gsap';
import { Plus, ShieldCheck, GraduationCap, Users as UsersIcon, ArrowRight, Trash2, Boxes } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { BatchAPI } from '../services/endpoints';
import { EASE } from '../utils/animations';

const ROLE_CARDS = [
  { role: 'admin', label: 'Admin', Icon: ShieldCheck, blurb: 'Platform administrators' },
  { role: 'trainer', label: 'Trainers', Icon: GraduationCap, blurb: 'Course delivery team' },
  { role: 'trainee', label: 'Trainees', Icon: UsersIcon, blurb: 'B.Tech program cohorts' },
];

const EMPTY_BATCH = { name: '', role: 'trainee', description: '' };

export default function Batches() {
  const [filterRole, setFilterRole] = useState('trainee');
  const [batches, setBatches] = useState([]);
  const [summary, setSummary] = useState({ admin: 0, trainer: 0, trainee: 0 });
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_BATCH);
  const [saving, setSaving] = useState(false);
  const gridRef = useRef(null);

  const load = (role = filterRole) => {
    setLoading(true);
    BatchAPI.list(role)
      .then(({ data }) => {
        setBatches(data.data || []);
        if (data.summary) setSummary(data.summary);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(filterRole); }, [filterRole]);

  useEffect(() => {
    if (!gridRef.current || loading) return;
    const cards = gridRef.current.querySelectorAll('[data-batch-card]');
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { autoAlpha: 0, y: 16, scale: 0.97 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.05, ease: EASE.out, clearProps: 'transform,visibility' }
    );
  }, [batches, loading]);

  const openNew = () => {
    setForm({ ...EMPTY_BATCH, role: filterRole });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) return toast.error('Batch name is required');
    setSaving(true);
    try {
      await BatchAPI.create(form);
      toast.success('Batch created');
      setOpen(false);
      setFilterRole(form.role);
      load(form.role);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create batch');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (b) => {
    if (!confirm(`Delete batch "${b.name}" and all ${b.userCount} user(s) in it?`)) return;
    try {
      await BatchAPI.remove(b._id);
      toast.success('Batch deleted');
      load(filterRole);
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  const active = ROLE_CARDS.find((c) => c.role === filterRole);

  return (
    <>
      <PageHeader
        title="Manage Batches"
        subtitle="Group your users into batches, then bulk-upload them from Excel."
        actions={
          <button className="btn-primary inline-flex items-center gap-2" onClick={openNew}>
            <Plus className="w-4 h-4" strokeWidth={2} /> New batch
          </button>
        }
      />

      <div className="p-4 sm:p-8 space-y-6">
        {/* Role filter cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          {ROLE_CARDS.map(({ role, label, Icon, blurb }) => {
            const selected = filterRole === role;
            return (
              <button
                key={role}
                onClick={() => setFilterRole(role)}
                className={`card p-5 text-left transition-all duration-300 ${
                  selected
                    ? 'ring-2 ring-claude-crail border-claude-crail/40 -translate-y-0.5 shadow-claudeLg'
                    : 'hover:-translate-y-0.5 hover:shadow-claudeLg'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    selected ? 'bg-claude-crail text-white' : 'bg-claude-crail/10 text-claude-crailDark'
                  }`}>
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="font-serif text-2xl text-claude-text">{summary[role] ?? 0}</div>
                </div>
                <div className="mt-3">
                  <div className="font-serif text-lg text-claude-text">{label}</div>
                  <div className="text-xs text-claude-subtle">{blurb}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Batches grid */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-lg text-claude-text">
              {active?.label} batches{' '}
              <span className="text-claude-subtle text-sm">
                ({batches.length})
              </span>
            </h2>
          </div>

          {loading ? <Loader /> : batches.length === 0 ? (
            <div className="card p-12 text-center">
              <Boxes className="w-10 h-10 mx-auto text-claude-subtle/40" strokeWidth={1.5} />
              <div className="font-serif text-lg text-claude-text mt-3">No {active?.label.toLowerCase()} batches yet</div>
              <p className="text-sm text-claude-subtle mt-1">
                Create a new {active?.label.slice(0, -1).toLowerCase()} batch, then bulk-upload users from Excel.
              </p>
              <button onClick={openNew} className="btn-primary mt-4 inline-flex items-center gap-2">
                <Plus className="w-4 h-4" strokeWidth={2} /> New {active?.label.slice(0, -1).toLowerCase()} batch
              </button>
            </div>
          ) : (
            <div ref={gridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {batches.map((b) => (
                <div key={b._id} data-batch-card className="card p-5 flex flex-col hover:-translate-y-1 hover:shadow-claudeLg transition-all duration-300">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs uppercase tracking-widest text-claude-crail">
                        {b.role} batch
                      </div>
                      <h3 className="font-serif text-lg text-claude-text mt-0.5">{b.name}</h3>
                    </div>
                    <span className="badge-manilla">{b.userCount} {b.userCount === 1 ? 'user' : 'users'}</span>
                  </div>
                  {b.description && (
                    <p className="text-sm text-claude-subtle mt-2 line-clamp-2">{b.description}</p>
                  )}
                  <div className="text-xs text-claude-subtle mt-3">
                    Created {new Date(b.createdAt).toLocaleDateString()}
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-claude-border">
                    <button
                      onClick={() => remove(b)}
                      className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} /> Delete
                    </button>
                    <Link
                      to={`/batches/${b._id}`}
                      className="btn-primary text-xs px-3 py-1.5 inline-flex items-center gap-1"
                    >
                      Open <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New batch"
        size="md"
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Creating...' : 'Create batch'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="label">Batch name</label>
            <input
              className="input"
              autoFocus
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. B.Tech Cohort — 2026"
            />
          </div>
          <div>
            <label className="label">Role</label>
            <select
              className="input"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="admin">Admin</option>
              <option value="trainer">Trainer</option>
              <option value="trainee">Trainee</option>
            </select>
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <textarea
              rows="2"
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </div>
      </Modal>
    </>
  );
}
