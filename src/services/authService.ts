import api from './api';
import type { User } from '../types';

export interface LoginResponse {
  token: string;
  user: User;
}

const DEMO_USERS: Record<string, { password: string; user: User; token: string }> = {
  maker1: {
    password: 'maker@123',
    token: 'mock-jwt-token-maker-001',
    user: {
      id: 'u-1',
      name: 'Rahul Sharma (Maker)',
      username: 'maker1',
      role: 'MAKER',
    },
  },
  checker1: {
    password: 'checker@123',
    token: 'mock-jwt-token-checker-002',
    user: {
      id: 'u-2',
      name: 'Priya Verma (Checker)',
      username: 'checker1',
      role: 'CHECKER',
    },
  },
  viewer1: {
    password: 'viewer@123',
    token: 'mock-jwt-token-viewer-003',
    user: {
      id: 'u-3',
      name: 'Ankit Mehta (Viewer)',
      username: 'viewer1',
      role: 'VIEWER',
    },
  },
};

export const loginUser = async (username: string, password: string): Promise<LoginResponse> => {
  try {
    const response = await api.post<LoginResponse>('/auth/login', { username, password });
    return response.data;
  } catch (err: any) {
    // If Mockoon explicitly returned 401/400 invalid credentials, throw error
    if (err.response && (err.response.status === 401 || err.response.status === 400)) {
      throw err;
    }
    // Fallback when Mockoon server is offline/unreachable
    const cleanUser = username.trim().toLowerCase();
    const record = DEMO_USERS[cleanUser];
    if (record && record.password === password.trim()) {
      return { token: record.token, user: record.user };
    }
    throw { response: { data: { message: 'Invalid username or password' } } };
  }
};
