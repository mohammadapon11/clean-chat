import { apiClient } from './client';
import { AuthResponse, LoginCredentials, User } from '@/types/auth.types';

export const authService = {
  /**
   * Logs in an existing user or automatically registers a new user by phone & name.
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/login', credentials);
  },

  /**
   * Fetches the current authenticated user profile using the Bearer token.
   */
  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>('/auth/me');
  },
};
