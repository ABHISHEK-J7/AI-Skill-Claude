import { Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './routes/ProtectedRoute';

// Public
import Landing from './pages/public/Landing';
import About from './pages/public/About';
import Courses from './pages/public/Courses';
import Certifications from './pages/public/Certifications';
import Login from './pages/auth/Login';

// Trainee
import TraineeDashboard from './pages/trainee/TraineeDashboard';
import MyCourses from './pages/trainee/MyCourses';
import ModuleDetails from './pages/trainee/ModuleDetails';
import PracticeTasks from './pages/trainee/PracticeTasks';
import SubmitTask from './pages/trainee/SubmitTask';
import MockTests from './pages/trainee/MockTests';
import TestAttempt from './pages/trainee/TestAttempt';
import Results from './pages/trainee/Results';
import ResultDetails from './pages/trainee/ResultDetails';
import Progress from './pages/trainee/Progress';
import Certificates from './pages/trainee/Certificates';

// Trainer
import TrainerDashboard from './pages/trainer/TrainerDashboard';
import AssignedCourses from './pages/trainer/AssignedCourses';
import TrainerTasks from './pages/trainer/TrainerTasks';
import TrainerSubmissions from './pages/trainer/TrainerSubmissions';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<About />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/certifications" element={<Certifications />} />
      </Route>

      <Route path="/login" element={<Login />} />

      {/* Trainee */}
      <Route
        element={
          <ProtectedRoute roles={['trainee']}>
            <DashboardLayout variant="trainee" />
          </ProtectedRoute>
        }
      >
        <Route path="/trainee" element={<TraineeDashboard />} />
        <Route path="/trainee/courses" element={<MyCourses />} />
        <Route path="/trainee/courses/:courseId" element={<ModuleDetails />} />
        <Route path="/trainee/tasks" element={<PracticeTasks />} />
        <Route path="/trainee/tasks/:id" element={<SubmitTask />} />
        <Route path="/trainee/mock-tests" element={<MockTests />} />
        <Route path="/trainee/mock-tests/:id" element={<TestAttempt />} />
        <Route path="/trainee/results" element={<Results />} />
        <Route path="/trainee/results/:id" element={<ResultDetails />} />
        <Route path="/trainee/progress" element={<Progress />} />
        <Route path="/trainee/certificates" element={<Certificates />} />
      </Route>

      {/* Trainer */}
      <Route
        element={
          <ProtectedRoute roles={['trainer']}>
            <DashboardLayout variant="trainer" />
          </ProtectedRoute>
        }
      >
        <Route path="/trainer" element={<TrainerDashboard />} />
        <Route path="/trainer/courses" element={<AssignedCourses />} />
        <Route path="/trainer/tasks" element={<TrainerTasks />} />
        <Route path="/trainer/submissions" element={<TrainerSubmissions />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
