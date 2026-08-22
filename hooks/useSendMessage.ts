import { useMutation, useQueryClient, InfiniteData } from '@tanstack/react-query';
import { messageService } from '@/services/api/message.service';
import { QUERY_KEYS } from '@/lib/constants';
import { Message, MessagesResponse } from '@/types/message.types';
import { Conversation } from '@/types/conversation.types';

interface SendMessageOptions {
  onSuccess?: (message: Message) => void;
  onError?: (error: Error) => void;
}

export function useSendMessage(conversationId: string, options?: SendMessageOptions) {
  const queryClient = useQueryClient();

  return useMutation<Message, Error, string>({
    mutationFn: (text: string) =>
      messageService.sendMessage({ conversationId, text }),
    onSuccess: (newMessage: Message) => {
      // 1. Add server-confirmed message to TanStack Query messages cache
      queryClient.setQueryData<InfiniteData<MessagesResponse>>(
        QUERY_KEYS.MESSAGES.LIST(conversationId),
        (oldData) => {
          if (!oldData || oldData.pages.length === 0) {
            return {
              pages: [
                {
                  messages: [newMessage],
                  hasMore: false,
                },
              ],
              pageParams: [undefined],
            };
          }

          // Check if message already exists in any cached page
          const alreadyExists = oldData.pages.some((page) =>
            page.messages?.some((m) => m._id === newMessage._id)
          );
          if (alreadyExists) return oldData;

          // Append to recent page (index 0)
          const updatedPages = oldData.pages.map((page, index) => {
            if (index === 0) {
              return {
                ...page,
                messages: [...(page.messages || []), newMessage],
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

      // 2. Update conversation list lastMessage preview in cache
      queryClient.setQueryData<Conversation[]>(
        QUERY_KEYS.CONVERSATIONS.ALL,
        (oldConversations) => {
          if (!oldConversations) return oldConversations;
          return oldConversations.map((conv) => {
            if (conv._id === conversationId) {
              return {
                ...conv,
                lastMessage: {
                  _id: newMessage._id,
                  text: newMessage.text,
                  sender: newMessage.sender,
                  createdAt: newMessage.createdAt,
                },
                updatedAt: newMessage.createdAt,
              };
            }
            return conv;
          });
        }
      );

      options?.onSuccess?.(newMessage);
    },
    onError: (error: Error) => {
      options?.onError?.(error);
    },
  });
}
