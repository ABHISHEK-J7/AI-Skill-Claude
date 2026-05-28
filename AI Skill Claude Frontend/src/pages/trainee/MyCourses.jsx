import { useEffect, useState } from 'react';
import DashboardHeader from '../../components/layout/DashboardHeader';
import CourseCard from '../../components/cards/CourseCard';
import Loader from '../../components/common/Loader';
import { CourseAPI, ProgressAPI } from '../../services/endpoints';
import { useAuth } from '../../context/AuthContext';

export default function MyCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([CourseAPI.list(), ProgressAPI.get(user._id)])
      .then(([c, p]) => {
        setCourses(c.data.data);
        const map = {};
        (p.data.data || []).forEach((row) => { map[row.courseId?._id || row.courseId] = row.overallProgress; });
        setProgress(map);
      })
      .finally(() => setLoading(false));
  }, [user._id]);

  if (loading) return <Loader />;
  return (
    <>
      <DashboardHeader title="My Courses" subtitle="Pick up where you left off" />
      <div className="p-4 sm:p-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((c) => (
            <CourseCard
              key={c._id}
              course={c}
              modulesCount={0}
              progress={progress[c._id] ?? 0}
              to={`/trainee/courses/${c._id}`}
            />
          ))}
        </div>
      </div>
    </>
  );
}
