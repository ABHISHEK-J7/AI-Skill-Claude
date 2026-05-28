import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/layout/DashboardHeader';
import Loader from '../../components/common/Loader';
import Empty from '../../components/common/Empty';
import { TestAttemptAPI } from '../../services/endpoints';

export default function Results() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    TestAttemptAPI.myResults()
      .then(({ data }) => setAttempts(data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <>
      <DashboardHeader title="My Results" subtitle="All mock test attempts" />
      <div className="p-4 sm:p-8">
        {attempts.length === 0 ? (
          <Empty title="No results yet" message="Take a mock test to see your score." />
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-claude-paper text-claude-subtle text-xs uppercase tracking-widest">
                <tr>
                  <th className="text-left p-4">Test</th>
                  <th className="text-left p-4">Course</th>
                  <th className="text-left p-4">Score</th>
                  <th className="text-left p-4">Percentage</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Date</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a._id} className="border-t border-claude-border">
                    <td className="p-4 font-medium">{a.mockTestId?.title}</td>
                    <td className="p-4 text-claude-subtle">{a.mockTestId?.courseId?.title}</td>
                    <td className="p-4">{a.score}/{a.mockTestId?.totalMarks}</td>
                    <td className="p-4 font-semibold text-claude-crailDark">{a.percentage}%</td>
                    <td className="p-4 capitalize">{a.status.replace('_', ' ')}</td>
                    <td className="p-4 text-xs text-claude-subtle">{a.submittedAt ? new Date(a.submittedAt).toLocaleString() : '—'}</td>
                    <td className="p-4">
                      <Link to={`/trainee/results/${a._id}`} className="btn-outline text-xs">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
