export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://frontend-task-chatapp.onrender.com/api';

export const WS_BASE_URL =
  process.env.NEXT_PUBLIC_WS_URL || 'https://frontend-task-chatapp.onrender.com';

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'clean_chat_auth_token',
  AUTH_USER: 'clean_chat_auth_user',
} as const;

export const QUERY_KEYS = {
  AUTH: {
    ME: ['auth', 'me'] as const,
  },
  USERS: {
    SEARCH: (query: string) => ['users', 'search', query] as const,
  },
  CONVERSATIONS: {
    ALL: ['conversations'] as const,
    DETAIL: (id: string) => ['conversations', id] as const,
  },
  MESSAGES: {
    LIST: (conversationId: string) => ['messages', conversationId] as const,
  },
} as const;

export const SOCKET_EVENTS = {
  CLIENT: {
    MESSAGE_SEND: 'message:send',
  },
  SERVER: {
    MESSAGE_NEW: 'message:new',
    CONVERSATION_UPDATED: 'conversation:updated',
  },
} as const;
