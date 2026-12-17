import axios from 'axios';

const API_BASE_URL = typeof window === 'undefined' ? process.env.API_SERVER_URL || 'http://localhost:3000' : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
