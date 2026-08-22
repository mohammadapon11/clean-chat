import { apiClient } from './client';
import {
  GetMessagesParams,
  Message,
  MessagesResponse,
  SendMessagePayload,
} from '@/types/message.types';

export const messageService = {
  /**
   * Fetches messages for a conversation with cursor-based pagination.
   * GET /conversations/{conversationId}/messages?limit=...&before=...
   */
  async getMessages(
    conversationId: string,
    params?: GetMessagesParams
  ): Promise<MessagesResponse> {
    return apiClient.get<MessagesResponse>(
      `/conversations/${conversationId}/messages`,
      { params: params as Record<string, string | number | undefined> }
    );
  },

  /**
   * Sends a new message in a conversation.
   * POST /messages
   */
  async sendMessage(payload: SendMessagePayload): Promise<Message> {
    return apiClient.post<Message>('/messages', payload);
  },
};
