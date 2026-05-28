import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import Empty from '../../components/common/Empty';
import MockTestCard from '../../components/cards/MockTestCard';
import { MockTestAPI, TestAttemptAPI } from '../../services/endpoints';

export default function MockTests() {
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([MockTestAPI.forTrainee(), TestAttemptAPI.myResults()])
      .then(([t, a]) => {
        setTests(t.data.data || []);
        const map = {};
        (a.data.data || []).forEach((att) => {
          const id = att.mockTestId?._id || att.mockTestId;
          if (!map[id] || new Date(map[id].submittedAt) < new Date(att.submittedAt)) {
            map[id] = att;
          }
        });
        setAttempts(map);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  return (
    <>
      <DashboardHeader title="Mock Tests" subtitle="Published tests across your courses" />
      <div className="p-4 sm:p-8">
        {tests.length === 0 ? (
          <Empty title="No published tests" message="Once admin publishes a mock test, it'll appear here." />
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {tests.map((t) => (
              <MockTestCard
                key={t._id}
                test={t}
                attempt={attempts[t._id]}
                to={`/trainee/mock-tests/${t._id}`}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
