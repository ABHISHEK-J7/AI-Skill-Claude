import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, FileSpreadsheet, Download, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import { CourseAPI, ModuleAPI, MockTestAPI } from '../services/endpoints';
import { parseQuestionsFromFile, downloadTemplate } from '../utils/excelImport';

const EMPTY_Q = () => ({ questionText: '', questionType: 'mcq', options: ['', '', '', ''], correctAnswer: '', marks: 1, difficulty: 'easy' });

export default function MockTestForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const isEdit = Boolean(id);

  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [test, setTest] = useState({
    title: '', description: '',
    courseId: '', moduleId: '',
    durationMinutes: 30, passMarks: 0,
    visibility: 'trainee_only', isPublished: false,
  });
  const [questions, setQuestions] = useState([EMPTY_Q()]);
  const [loading, setLoading] = useState(isEdit);
  const fileInputRef = useRef(null);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    CourseAPI.list().then(({ data }) => setCourses(data.data));
    if (isEdit) {
      MockTestAPI.get(id).then(({ data }) => {
        setTest({
          title: data.data.test.title,
          description: data.data.test.description,
          courseId: data.data.test.courseId?._id || data.data.test.courseId,
          moduleId: data.data.test.moduleId?._id || data.data.test.moduleId || '',
          durationMinutes: data.data.test.durationMinutes,
          passMarks: data.data.test.passMarks,
          visibility: data.data.test.visibility,
          isPublished: data.data.test.isPublished,
        });
        setQuestions(
          (data.data.questions || []).map((q) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            options: q.options?.length ? q.options : ['', '', '', ''],
            correctAnswer: q.correctAnswer || '',
            marks: q.marks, difficulty: q.difficulty,
          }))
        );
        setLoading(false);
      });
    }
  }, [id, isEdit]);

  useEffect(() => {
    if (!test.courseId) { setModules([]); return; }
    ModuleAPI.byCourse(test.courseId).then(({ data }) => setModules(data.data));
  }, [test.courseId]);

  const addQuestion = () => setQuestions([...questions, EMPTY_Q()]);

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const { questions: parsed, issues } = await parseQuestionsFromFile(file);
      if (!parsed.length) {
        toast.error('No valid questions found in the file');
        return;
      }
      // Strip empty starter rows when appending
      setQuestions((prev) => {
        const meaningful = prev.filter(
          (q) => (q.questionText || '').trim() || (q.options || []).some((o) => (o || '').trim())
        );
        return [...meaningful, ...parsed];
      });
      toast.success(`Imported ${parsed.length} question${parsed.length === 1 ? '' : 's'}`);
      if (issues.length) {
        toast(`${issues.length} row${issues.length === 1 ? '' : 's'} had warnings — check console`, { duration: 5000 });
        // eslint-disable-next-line no-console
        console.warn('Excel import warnings:\n' + issues.join('\n'));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to read file');
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const clearAllQuestions = () => {
    if (!confirm(`Remove all ${questions.length} question(s) from this test?`)) return;
    setQuestions([EMPTY_Q()]);
  };
  const removeQuestion = (i) => setQuestions(questions.filter((_, idx) => idx !== i));
  const updateQ = (i, patch) => setQuestions(questions.map((q, idx) => idx === i ? { ...q, ...patch } : q));

  const submit = async (publishNow = false) => {
    if (!test.title) return toast.error('Title is required');
    if (!test.courseId) return toast.error('Pick a course');
    if (!questions.length) return toast.error('Add at least one question');
    const payload = {
      ...test,
      isPublished: publishNow ? true : test.isPublished,
      durationMinutes: Number(test.durationMinutes),
      passMarks: Number(test.passMarks),
      questions: questions.map((q) => ({
        ...q,
        marks: Number(q.marks),
        options: q.questionType === 'mcq' ? q.options.filter(Boolean) : [],
      })),
    };
    if (!payload.moduleId) delete payload.moduleId;
    try {
      if (isEdit) {
        await MockTestAPI.update(id, payload);
        toast.success('Saved');
      } else {
        await MockTestAPI.create(payload);
        toast.success('Created');
      }
      nav('/mock-tests');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <PageHeader
        title={isEdit ? 'Edit Mock Test' : 'Create Mock Test'}
        subtitle="Trainees only see the test once you publish"
        actions={
          <>
            <button className="btn-outline" onClick={() => submit(false)}>Save draft</button>
            <button className="btn-primary" onClick={() => submit(true)}>Save & publish</button>
          </>
        }
      />
      <div className="p-4 sm:p-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6 space-y-3">
            <div>
              <label className="label">Title</label>
              <input className="input" value={test.title} onChange={(e) => setTest({ ...test, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea rows="2" className="input" value={test.description} onChange={(e) => setTest({ ...test, description: e.target.value })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Course</label>
                <select className="input" value={test.courseId} onChange={(e) => setTest({ ...test, courseId: e.target.value, moduleId: '' })}>
                  <option value="">Select...</option>
                  {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Module (optional)</label>
                <select className="input" value={test.moduleId} onChange={(e) => setTest({ ...test, moduleId: e.target.value })} disabled={!test.courseId}>
                  <option value="">—</option>
                  {modules.map((m) => <option key={m._id} value={m._id}>M{m.order} · {m.title}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Duration (mins)</label>
                <input type="number" className="input" value={test.durationMinutes} onChange={(e) => setTest({ ...test, durationMinutes: e.target.value })} />
              </div>
              <div>
                <label className="label">Pass marks</label>
                <input type="number" className="input" value={test.passMarks} onChange={(e) => setTest({ ...test, passMarks: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Visibility</label>
              <select className="input" value={test.visibility} onChange={(e) => setTest({ ...test, visibility: e.target.value })}>
                <option value="trainee_only">Trainee only (default)</option>
                <option value="trainer_visible">Trainer visible too</option>
              </select>
            </div>
          </div>

          {/* Bulk import from Excel */}
          <div className="card p-5 border-dashed border-2 border-claude-crail/30 bg-claude-crail/5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-claude-crail/15 text-claude-crailDark flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="font-serif text-lg text-claude-text">Bulk import from Excel</div>
                  <p className="text-xs text-claude-subtle mt-0.5 max-w-md">
                    Upload an .xlsx / .csv with columns:{' '}
                    <code className="bg-white px-1 py-0.5 rounded text-[11px]">Question, Option 1, Option 2, Option 3, Option 4, Answer</code>.
                    Imported questions are appended below.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={downloadTemplate}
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
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-xs text-claude-subtle">
              {questions.length} question{questions.length === 1 ? '' : 's'} in this test
            </div>
            {questions.length > 1 && (
              <button
                type="button"
                onClick={clearAllQuestions}
                className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" strokeWidth={2} /> Clear all
              </button>
            )}
          </div>

          <div className="space-y-3">
            {questions.map((q, i) => (
              <div key={i} className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs uppercase tracking-widest text-claude-crail">Question {i + 1}</div>
                  <button className="text-xs text-red-600" onClick={() => removeQuestion(i)} disabled={questions.length === 1}>Remove</button>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 mb-3">
                  <div>
                    <label className="label">Type</label>
                    <select className="input" value={q.questionType} onChange={(e) => updateQ(i, { questionType: e.target.value })}>
                      <option value="mcq">MCQ</option>
                      <option value="short_answer">Short answer</option>
                      <option value="coding">Coding</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Marks</label>
                    <input type="number" className="input" value={q.marks} onChange={(e) => updateQ(i, { marks: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Difficulty</label>
                    <select className="input" value={q.difficulty} onChange={(e) => updateQ(i, { difficulty: e.target.value })}>
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label">Question text</label>
                  <textarea rows="2" className="input" value={q.questionText} onChange={(e) => updateQ(i, { questionText: e.target.value })} />
                </div>

                {q.questionType === 'mcq' ? (
                  <div className="mt-3 space-y-2">
                    <label className="label">Options (mark the correct one)</label>
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${i}`}
                          checked={q.correctAnswer === opt && opt !== ''}
                          onChange={() => updateQ(i, { correctAnswer: opt })}
                          className="accent-claude-crail"
                        />
                        <input
                          className="input"
                          value={opt}
                          onChange={(e) => {
                            const next = [...q.options];
                            next[oi] = e.target.value;
                            const patch = { options: next };
                            if (q.correctAnswer === opt) patch.correctAnswer = e.target.value;
                            updateQ(i, patch);
                          }}
                          placeholder={`Option ${oi + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3">
                    <label className="label">Expected answer (reference, optional)</label>
                    <textarea rows="2" className="input" value={q.correctAnswer} onChange={(e) => updateQ(i, { correctAnswer: e.target.value })} />
                  </div>
                )}
              </div>
            ))}

            <button className="btn-outline w-full inline-flex items-center justify-center gap-2" onClick={addQuestion}>
              <Plus className="w-4 h-4" strokeWidth={2} /> Add question
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-serif text-lg">Summary</h3>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-claude-subtle">Questions</span><span className="font-semibold">{questions.length}</span></div>
              <div className="flex justify-between"><span className="text-claude-subtle">Total marks</span><span className="font-semibold">{questions.reduce((s, q) => s + Number(q.marks || 0), 0)}</span></div>
              <div className="flex justify-between"><span className="text-claude-subtle">Duration</span><span className="font-semibold">{test.durationMinutes}m</span></div>
            </div>
          </div>

          <div className="card p-5 bg-claude-paper text-sm">
            <div className="text-xs uppercase tracking-widest text-claude-crail">Mock test rule</div>
            <p className="mt-2 text-claude-text">
              Once published, this test appears <span className="font-medium">only on trainee dashboards</span> under the selected course.
              Trainers will only see it if you set visibility to "trainer visible".
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
