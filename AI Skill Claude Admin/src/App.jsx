import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Batches from './pages/Batches';
import BatchDetail from './pages/BatchDetail';
import Courses from './pages/Courses';
import Modules from './pages/Modules';
import Tasks from './pages/Tasks';
import MockTests from './pages/MockTests';
import MockTestForm from './pages/MockTestForm';
import Submissions from './pages/Submissions';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<AdminLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/batches" element={<Batches />} />
        <Route path="/batches/:id" element={<BatchDetail />} />
        {/* Back-compat: old /users URL → /batches */}
        <Route path="/users" element={<Navigate to="/batches" replace />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/modules" element={<Modules />} />
        <Route path="/tasks/:role" element={<Tasks />} />
        <Route path="/mock-tests" element={<MockTests />} />
        <Route path="/mock-tests/new" element={<MockTestForm />} />
        <Route path="/mock-tests/:id/edit" element={<MockTestForm />} />
        <Route path="/submissions" element={<Submissions />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
