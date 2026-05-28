import api from './api';

export const AuthAPI = {
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload),
  profile: () => api.get('/auth/profile'),
};

export const CourseAPI = {
  list: () => api.get('/courses'),
  get: (id) => api.get(`/courses/${id}`),
};

export const ModuleAPI = {
  byCourse: (courseId) => api.get(`/modules/course/${courseId}`),
};

export const TaskAPI = {
  trainer: () => api.get('/tasks/trainer'),
  trainee: () => api.get('/tasks/trainee'),
  get: (id) => api.get(`/tasks/${id}`),
  markComplete: (id, body) => api.patch(`/tasks/${id}/complete`, body),
};

export const SubmissionAPI = {
  create: (payload) => api.post('/submissions', payload),
  mine: () => api.get('/submissions/mine'),
  byTask: (taskId) => api.get(`/submissions/task/${taskId}`),
  forTrainer: () => api.get('/submissions/trainer'),
  feedback: (id, body) => api.put(`/submissions/${id}/feedback`, body),
};

export const MockTestAPI = {
  forTrainee: () => api.get('/mock-tests/trainee'),
  list: () => api.get('/mock-tests'),
  get: (id) => api.get(`/mock-tests/${id}`),
  byCourse: (courseId) => api.get(`/mock-tests/course/${courseId}`),
};

export const TestAttemptAPI = {
  start: (mockTestId, count) => api.post('/test-attempts/start', { mockTestId, count }),
  submit: (payload) => api.post('/test-attempts/submit', payload),
  myResults: () => api.get('/test-attempts/my-results'),
  get: (id) => api.get(`/test-attempts/${id}`),
};

export const ProgressAPI = {
  get: (traineeId) => api.get(`/progress/${traineeId}`),
};

export const DashboardAPI = {
  trainer: () => api.get('/dashboard/trainer'),
  trainee: () => api.get('/dashboard/trainee'),
};
