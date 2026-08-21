import { User } from './auth.types';

export type MessageDeliveryStatus = 'sending' | 'sent' | 'failed';

export interface Message {
  _id: string;
  conversation: string;
  sender: string | User;
  text: string;
  createdAt: string;
  updatedAt?: string;
  status?: MessageDeliveryStatus;
  tempId?: string;
}

export interface SendMessagePayload {
  conversationId: string;
  text: string;
}

export interface MessagesResponse {
  messages: Message[];
  hasMore: boolean;
}

export interface GetMessagesParams {
  limit?: number;
  before?: string;
}
