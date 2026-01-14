import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (email, password, username) =>
    api.post('/auth/register', { email, password, username }),
  
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  
  getMe: () =>
    api.get('/auth/me'),
};

// NFL API
export const nflAPI = {
  getState: () =>
    api.get('/nfl/state'),
};

// Players API
export const playersAPI = {
  getByPosition: (position) =>
    api.get(`/players/${position}`),
  
  refresh: () =>
    api.post('/players/refresh'),
};

// Lineups API
export const lineupsAPI = {
  submit: (lineup) =>
    api.post('/lineups', lineup),
  
  getMine: () =>
    api.get('/lineups/mine'),
  
  getHistory: () =>
    api.get('/lineups/history'),
};

// Leaderboard API
export const leaderboardAPI = {
  getCurrent: () =>
    api.get('/leaderboard'),
  
  getByWeek: (week, year) =>
    api.get(`/leaderboard/${week}/${year}`),
};

export default api;
