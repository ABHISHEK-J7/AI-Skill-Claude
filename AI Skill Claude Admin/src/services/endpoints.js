import api from './api';

export const AuthAPI = {
  login: (payload) => api.post('/auth/login', payload),
  profile: () => api.get('/auth/profile'),
};
export const DashboardAPI = { admin: () => api.get('/dashboard/admin') };

export const UserAPI = {
  list: (params = {}) => api.get('/users', { params }),
  get: (id) => api.get(`/users/${id}`),
  create: (payload) => api.post('/users', payload),
  update: (id, payload) => api.put(`/users/${id}`, payload),
  remove: (id) => api.delete(`/users/${id}`),
};

export const BatchAPI = {
  list: (role) => api.get('/batches', { params: role ? { role } : {} }),
  get: (id) => api.get(`/batches/${id}`),
  create: (payload) => api.post('/batches', payload),
  update: (id, payload) => api.put(`/batches/${id}`, payload),
  remove: (id, keepUsers = false) => api.delete(`/batches/${id}`, { params: { keepUsers } }),
  addUser: (id, payload) => api.post(`/batches/${id}/users`, payload),
  bulkAddUsers: (id, users) => api.post(`/batches/${id}/users/bulk`, { users }),
};

export const CourseAPI = {
  list: () => api.get('/courses'),
  get: (id) => api.get(`/courses/${id}`),
  create: (payload) => api.post('/courses', payload),
  update: (id, payload) => api.put(`/courses/${id}`, payload),
  remove: (id) => api.delete(`/courses/${id}`),
};

export const ModuleAPI = {
  byCourse: (courseId) => api.get(`/modules/course/${courseId}`),
  create: (payload) => api.post('/modules', payload),
  update: (id, payload) => api.put(`/modules/${id}`, payload),
  remove: (id) => api.delete(`/modules/${id}`),
};

export const TaskAPI = {
  list: () => api.get('/tasks/all'),
  create: (payload) => api.post('/tasks', payload),
  update: (id, payload) => api.put(`/tasks/${id}`, payload),
  remove: (id) => api.delete(`/tasks/${id}`),
};

export const SubmissionAPI = {
  all: () => api.get('/submissions/all'),
  byTask: (taskId) => api.get(`/submissions/task/${taskId}`),
  feedback: (id, payload) => api.put(`/submissions/${id}/feedback`, payload),
};

export const MockTestAPI = {
  list: () => api.get('/mock-tests'),
  get: (id) => api.get(`/mock-tests/${id}`),
  create: (payload) => api.post('/mock-tests', payload),
  update: (id, payload) => api.put(`/mock-tests/${id}`, payload),
  remove: (id) => api.delete(`/mock-tests/${id}`),
  togglePublish: (id, isPublished) => api.patch(`/mock-tests/${id}/publish`, { isPublished }),
};
