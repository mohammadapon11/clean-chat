import { apiClient } from './client';
import { User } from '@/types/auth.types';

export const userService = {
  /**
   * Searches for users by name or phone number.
   */
  async searchUsers(query: string): Promise<User[]> {
    const trimmed = query.trim();
    if (!trimmed) {
      return [];
    }
    return apiClient.get<User[]>('/users/search', {
      params: { q: trimmed },
    });
  },
};
