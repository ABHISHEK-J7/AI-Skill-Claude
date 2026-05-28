import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import Empty from '../../components/common/Empty';
import TaskCard from '../../components/cards/TaskCard';
import { TaskAPI } from '../../services/endpoints';
import { EASE } from '../../utils/animations';

export default function PracticeTasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const gridRef = useRef(null);

  useEffect(() => {
    TaskAPI.trainee()
      .then(({ data }) => setTasks(data.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.difficulty === filter);

  useEffect(() => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('[data-task]');
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { autoAlpha: 0, y: 20, scale: 0.97 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.06, ease: EASE.out }
    );
  }, [filtered.length, filter]);

  return (
    <>
      <DashboardHeader title="Practice Tasks" subtitle="Submit answers, code, or a GitHub link" />
      <div className="p-4 sm:p-8">
        <div className="flex gap-2 mb-5">
          {['all', 'easy', 'medium', 'hard'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-sm capitalize ${
                filter === f ? 'bg-claude-crail text-white' : 'bg-white border border-claude-border'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? <Loader /> : filtered.length === 0 ? (
          <Empty title="No practice tasks" message="Your trainer or admin hasn't assigned tasks for this filter yet." />
        ) : (
          <div ref={gridRef} className="grid md:grid-cols-2 gap-4">
            {filtered.map((t) => <div key={t._id} data-task><TaskCard task={t} /></div>)}
          </div>
        )}
      </div>
    </>
  );
}
