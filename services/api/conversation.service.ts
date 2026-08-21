import { apiClient } from './client';
import {
  Conversation,
  ConversationsResponse,
  StartDirectConversationResponse,
} from '@/types/conversation.types';

export const conversationService = {
  /**
   * Fetches all conversations (direct and group) for the current user.
   */
  async getConversations(): Promise<Conversation[]> {
    const response = await apiClient.get<ConversationsResponse | Conversation[]>('/conversations');
    if (Array.isArray(response)) {
      return response;
    }
    return response.data || [];
  },

  /**
   * Starts or opens a 1-to-1 conversation with another user by user ID.
   */
  async createDirectConversation(userId: string): Promise<StartDirectConversationResponse> {
    return apiClient.post<StartDirectConversationResponse>('/conversations', { userId });
  },
};
