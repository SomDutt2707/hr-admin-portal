import { graphqlRequest } from './api';
import type { User } from '../types';

export interface LoginResponse {
  token: string;
  user: User;
}

export const loginUser = async (username: string, password: string): Promise<LoginResponse> => {
  const query = `
    query Login($username: String!, $password: String!) {
      login(username: $username, password: $password) {
        success
        message
        token
        user {
          id
          username
          fullName
          role
        }
      }
    }
  `;

  try {
    const data = await graphqlRequest<{
      login: {
        success: boolean;
        message: string;
        token?: string;
        user?: { id: string; username: string; fullName: string; role: any };
      };
    }>(query, { username, password });

    if (!data.login.success || !data.login.user || !data.login.token) {
      throw { response: { data: { message: data.login.message || 'Invalid username or password' } } };
    }

    return {
      token: data.login.token,
      user: {
        id: data.login.user.id,
        username: data.login.user.username,
        name: data.login.user.fullName,
        role: data.login.user.role,
      },
    };
  } catch (err: any) {
    if (err?.response) throw err;
    throw { response: { data: { message: err?.message || 'Unable to connect to Quarkus GraphQL server' } } };
  }
};
