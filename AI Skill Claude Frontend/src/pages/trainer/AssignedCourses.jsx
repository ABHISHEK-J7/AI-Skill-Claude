import { useEffect, useState } from 'react';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import CourseCard from '../../components/cards/CourseCard';
import { CourseAPI } from '../../services/endpoints';
import { useAuth } from '../../context/AuthContext';

export default function AssignedCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    CourseAPI.list()
      .then(({ data }) => {
        const assignedIds = new Set((user.assignedCourses || []).map((c) => String(c._id || c)));
        setCourses((data.data || []).filter((c) => assignedIds.has(String(c._id))));
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <Loader />;
  return (
    <>
      <DashboardHeader title="Assigned Courses" subtitle="Courses you'll be teaching" />
      <div className="p-4 sm:p-8">
        {courses.length === 0 ? (
          <p className="text-sm text-claude-subtle">No courses assigned yet. Reach out to your admin.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((c) => <CourseCard key={c._id} course={c} to="/trainer/tasks" />)}
          </div>
        )}
      </div>
    </>
  );
}
