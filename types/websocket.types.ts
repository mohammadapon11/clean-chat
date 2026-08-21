import { Conversation } from './conversation.types';
import { Message, SendMessagePayload } from './message.types';

export interface ServerToClientEvents {
  'message:new': (message: Message) => void;
  'conversation:updated': (conversation: Conversation) => void;
}

export interface ClientToServerEvents {
  'message:send': (
    payload: SendMessagePayload,
    callback?: (response: { error?: string; message?: Message }) => void
  ) => void;
}

export type SocketConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';
