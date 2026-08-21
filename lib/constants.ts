// Re-export from the centralized config module so existing imports keep working.
// Do NOT add process.env reads here — use lib/config.ts for that.
export { API_URL as API_BASE_URL, WS_URL as WS_BASE_URL } from '@/lib/config';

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
