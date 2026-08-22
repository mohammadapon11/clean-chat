import { Message } from '@/types/message.types';
import { NormalizedSocketMessageResult, RawSocketMessage } from '@/types/websocket.types';

/**
 * Normalizes a raw Socket.IO message event payload.
 *
 * Requirements:
 * - Maps `id` or `_id` to `_id`.
 * - Formats `createdAt` into an ISO date string.
 * - Extracts `conversationId` if present.
 * - Extracts `sender` if present.
 * - Extracts `text` if present.
 * - NEVER invents fake/default values for missing fields (sender, text, conversation).
 * - If enough information exists, returns `canConstructMessage: true` with a full `Message`.
 * - If critical fields are missing, returns `canConstructMessage: false` and `message: null`
 *   along with any extracted identifiers so React Query can target the invalidation/refetch.
 */
export function normalizeSocketMessage(raw: unknown): NormalizedSocketMessageResult {
  if (!raw || typeof raw !== 'object') {
    return {
      canConstructMessage: false,
      message: null,
    };
  }

  const data = raw as RawSocketMessage;

  // 1. Extract and normalize Message ID
  const messageId =
    typeof data._id === 'string' && data._id.trim()
      ? data._id.trim()
      : typeof data.id === 'string' && data.id.trim()
      ? data.id.trim()
      : undefined;

  // 2. Extract Conversation ID
  let conversationId: string | undefined;
  if (typeof data.conversation === 'string' && data.conversation.trim()) {
    conversationId = data.conversation.trim();
  } else if (
    data.conversation &&
    typeof data.conversation === 'object' &&
    '_id' in data.conversation &&
    typeof data.conversation._id === 'string'
  ) {
    conversationId = data.conversation._id.trim();
  } else if (typeof data.conversationId === 'string' && data.conversationId.trim()) {
    conversationId = data.conversationId.trim();
  }

  // 3. Extract Sender
  let sender = data.sender;
  if (sender && typeof sender === 'object' && '_id' in sender && typeof sender._id === 'string') {
    // Retain object structure if valid User shape
  } else if (typeof sender === 'string' && sender.trim()) {
    sender = sender.trim();
  } else {
    sender = undefined;
  }

  // 4. Extract Text
  const text = typeof data.text === 'string' ? data.text : undefined;

  // 5. Normalize CreatedAt to ISO format
  let createdAt: string | undefined;
  if (typeof data.createdAt === 'number' && !Number.isNaN(data.createdAt)) {
    try {
      createdAt = new Date(data.createdAt).toISOString();
    } catch {
      createdAt = undefined;
    }
  } else if (typeof data.createdAt === 'string' && data.createdAt.trim()) {
    try {
      const parsed = new Date(data.createdAt);
      createdAt = !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : undefined;
    } catch {
      createdAt = undefined;
    }
  }

  // Fallback to updatedAt if createdAt was not present
  if (!createdAt) {
    if (typeof data.updatedAt === 'number' && !Number.isNaN(data.updatedAt)) {
      try {
        createdAt = new Date(data.updatedAt).toISOString();
      } catch {
        createdAt = undefined;
      }
    } else if (typeof data.updatedAt === 'string' && data.updatedAt.trim()) {
      try {
        const parsed = new Date(data.updatedAt);
        createdAt = !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : undefined;
      } catch {
        createdAt = undefined;
      }
    }
  }

  // If createdAt is still missing, we can safely use current time for an incoming real-time message
  if (!createdAt) {
    createdAt = new Date().toISOString();
  }

  if (messageId && conversationId && sender !== undefined && text !== undefined) {
    const fullMessage: Message = {
      _id: messageId,
      conversation: conversationId,
      sender: sender as string | Message['sender'],
      text: text,
      createdAt: createdAt,
    };

    return {
      canConstructMessage: true,
      message: fullMessage,
      conversationId,
      messageId,
    };
  }

  return {
    canConstructMessage: false,
    message: null,
    conversationId,
    messageId,
  };
}
