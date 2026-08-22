import { Conversation } from './conversation.types';
import { Message, SendMessagePayload } from './message.types';
import { User } from './auth.types';

/**
 * Raw message payload received over Socket.IO (may have loose or different property naming/types).
 */
export interface RawSocketMessage {
  id?: string;
  _id?: string;
  conversation?: string | { _id: string; [key: string]: unknown };
  conversationId?: string;
  sender?: string | User | { _id: string; name?: string; phone?: string; [key: string]: unknown };
  text?: string;
  createdAt?: string | number;
  updatedAt?: string | number;
  [key: string]: unknown;
}

/**
 * Raw conversation payload received over Socket.IO.
 */
export interface RawSocketConversation {
  _id?: string;
  id?: string;
  type?: 'direct' | 'group';
  name?: string;
  participant?: User;
  participants?: User[];
  [key: string]: unknown;
}

/**
 * Result of attempting to normalize a raw socket message.
 */
export interface NormalizedSocketMessageResult {
  canConstructMessage: boolean;
  message: Message | null;
  conversationId?: string;
  messageId?: string;
}

export interface ServerToClientEvents {
  'message:new': (payload: RawSocketMessage | Message) => void;
  'conversation:updated': (payload: RawSocketConversation | Conversation) => void;
}

export interface ClientToServerEvents {
  'message:send': (
    payload: SendMessagePayload,
    callback?: (response: { error?: string; message?: Message }) => void
  ) => void;
}

export type SocketConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

