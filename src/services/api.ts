import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hr_portal_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function graphqlRequest<T = any>(
  query: string,
  variables: Record<string, any> = {}
): Promise<T> {
  const response = await api.post('/graphql', { query, variables });
  if (response.data?.errors && response.data.errors.length > 0) {
    const msg = response.data.errors[0].message || 'GraphQL operation failed';
    throw new Error(msg);
  }
  return response.data.data as T;
}

export default api;
