import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const login = (data: { email: string; password: string }) => API.post('/auth/login', data);
export const signup = (data: { name: string; email: string; password: string; role: string }) => API.post('/auth/signup', data);
export const getMe = () => API.get('/auth/me');

export const getCourses = () => API.get('/courses');
export const createCourse = (data: object) => API.post('/courses', data);
export const getCourse = (id: string) => API.get(`/courses/${id}`);
export const joinCourse = (joinCode: string) => API.post('/courses/join/class', { joinCode });
export const deleteCourse = (id: string) => API.delete(`/courses/${id}`);

export const generateTest = (data: object) => API.post('/tests/generate', data);
export const publishTest = (id: string) => API.post(`/tests/${id}/publish`);
export const getCourseTests = (courseId: string) => API.get(`/tests/course/${courseId}`);
export const getTest = (id: string) => API.get(`/tests/${id}`);
export const startTest = (id: string) => API.post(`/tests/${id}/start`);
export const submitTest = (id: string, data: object) => API.post(`/tests/${id}/submit`, data);
export const getTestAnalytics = (id: string) => API.get(`/tests/${id}/analytics`);
export const getMySubmissions = () => API.get('/tests/my/submissions');

export const getAdminStats = () => API.get('/admin/stats');
export const getAdminUsers = () => API.get('/admin/users');
export const toggleUser = (id: string) => API.put(`/admin/users/${id}/toggle`);
export const deleteUser = (id: string) => API.delete(`/admin/users/${id}`);
export const getAdminCourses = () => API.get('/admin/courses');
export const seedAdmin = () => API.post('/admin/seed');

export default API;
