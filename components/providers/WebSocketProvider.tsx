'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from 'react';
import { useQueryClient, InfiniteData } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { socketClient } from '@/services/socket/socket-client';
import { normalizeSocketMessage } from '@/lib/socket-normalizer';
import { QUERY_KEYS } from '@/lib/constants';
import { SocketConnectionStatus } from '@/types/websocket.types';
import { MessagesResponse } from '@/types/message.types';
import { Conversation } from '@/types/conversation.types';

interface WebSocketContextType {
  status: SocketConnectionStatus;
  isConnected: boolean;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const { token, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SocketConnectionStatus>(socketClient.getStatus());
  const wasConnectedRef = useRef(false);

  // Synchronize socket connection lifecycle with authentication state
  useEffect(() => {
    const unsubscribeStatus = socketClient.onStatusChange((newStatus) => {
      setStatus(newStatus);
    });

    if (isAuthenticated && token) {
      socketClient.connect(token);
    } else {
      socketClient.disconnect();
      wasConnectedRef.current = false;
    }

    return () => {
      unsubscribeStatus();
    };
  }, [isAuthenticated, token]);

  // Set up socket event listeners and cache integration
  useEffect(() => {
    const socket = socketClient.getSocket();
    if (!socket || !isAuthenticated) return;

    const handleConnect = () => {
      // If we were previously connected and just reconnected, invalidate active queries
      // to synchronize any messages that arrived while disconnected
      if (wasConnectedRef.current) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONVERSATIONS.ALL });
        queryClient.invalidateQueries({ queryKey: ['messages'], type: 'active' });
      }
      wasConnectedRef.current = true;
    };

    const handleNewMessage = (payload: unknown) => {
      const normalized = normalizeSocketMessage(payload);

      if (normalized.canConstructMessage && normalized.message) {
        const message = normalized.message;
        const convId = message.conversation;

        // 1. Update TanStack Query infinite messages cache if exists
        queryClient.setQueryData<InfiniteData<MessagesResponse>>(
          QUERY_KEYS.MESSAGES.LIST(convId),
          (oldData) => {
            if (!oldData || !oldData.pages || oldData.pages.length === 0) {
              return oldData;
            }

            // Deduplicate across all cached pages using normalized _id
            const alreadyExists = oldData.pages.some((page) =>
              page.messages?.some((m) => m._id === message._id)
            );

            if (alreadyExists) {
              return oldData;
            }

            // Append to recent page (page 0)
            const updatedPages = oldData.pages.map((page, index) => {
              if (index === 0) {
                return {
                  ...page,
                  messages: [...(page.messages || []), message],
                };
              }
              return page;
            });

            return {
              ...oldData,
              pages: updatedPages,
            };
          }
        );

        // 2. Update conversation list preview and timestamp in cache
        queryClient.setQueryData<Conversation[]>(
          QUERY_KEYS.CONVERSATIONS.ALL,
          (oldConversations) => {
            if (!oldConversations) return oldConversations;

            let conversationFound = false;
            const updated = oldConversations.map((conv) => {
              if (conv._id === convId) {
                conversationFound = true;
                return {
                  ...conv,
                  lastMessage: {
                    _id: message._id,
                    text: message.text,
                    sender: message.sender,
                    createdAt: message.createdAt,
                  },
                  updatedAt: message.createdAt,
                };
              }
              return conv;
            });

            // If the message is for a conversation not in the list, invalidate to fetch full conversation
            if (!conversationFound) {
              queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONVERSATIONS.ALL });
              return oldConversations;
            }

            return updated;
          }
        );
      } else {
        // Payload lacks sufficient information to safely construct a full Message.
        // Fallback to React Query targeted invalidation to ensure state consistency without fake values.
        if (normalized.conversationId) {
          queryClient.invalidateQueries({
            queryKey: QUERY_KEYS.MESSAGES.LIST(normalized.conversationId),
          });
        } else {
          queryClient.invalidateQueries({
            queryKey: ['messages'],
            type: 'active',
          });
        }
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONVERSATIONS.ALL });
      }
    };

    const handleConversationUpdated = () => {
      // Invalidate conversations list to refresh sidebar
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONVERSATIONS.ALL });
    };

    socket.on('connect', handleConnect);
    socket.on('message:new', handleNewMessage);
    socket.on('conversation:updated', handleConversationUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('message:new', handleNewMessage);
      socket.off('conversation:updated', handleConversationUpdated);
    };
  }, [isAuthenticated, queryClient, status]);

  const value = useMemo<WebSocketContextType>(
    () => ({
      status,
      isConnected: status === 'connected',
    }),
    [status]
  );

  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>;
}

export function useWebSocketContext(): WebSocketContextType {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocketContext must be used within a WebSocketProvider');
  }
  return context;
}
