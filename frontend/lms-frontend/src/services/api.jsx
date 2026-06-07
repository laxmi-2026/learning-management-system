import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

// Single axios instance used across the entire app
const api = axios.create({ baseURL: BASE_URL });

// Runs before every request — attaches JWT token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Runs after every response — if 401 (token expired) redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register : (data) => api.post('/auth/register', data),
  login    : (data) => api.post('/auth/login', data),
};

export const courseAPI = {
  getAll     : ()         => api.get('/courses'),
  getAllAdmin : ()         => api.get('/courses/all'),
  getById    : (id)       => api.get(`/courses/${id}`),
  search     : (keyword)  => api.get(`/courses/search?keyword=${keyword}`),
  create     : (data)     => api.post('/courses', data),
  update     : (id, data) => api.put(`/courses/${id}`, data),
  remove     : (id)       => api.delete(`/courses/${id}`),
  enroll     : (id)       => api.post(`/courses/${id}/enroll`),
  complete   : (id)       => api.put(`/courses/${id}/complete`),
  myCourses  : ()         => api.get('/courses/my-courses'),
  stats      : ()         => api.get('/courses/stats'),
};

export default api;