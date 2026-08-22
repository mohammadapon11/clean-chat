import { useInfiniteQuery } from '@tanstack/react-query';
import { messageService } from '@/services/api/message.service';
import { QUERY_KEYS } from '@/lib/constants';
import { MessagesResponse } from '@/types/message.types';

const DEFAULT_PAGE_LIMIT = 30;

export function useMessages(conversationId: string) {
  return useInfiniteQuery<MessagesResponse, Error>({
    queryKey: QUERY_KEYS.MESSAGES.LIST(conversationId),
    queryFn: ({ pageParam }) =>
      messageService.getMessages(conversationId, {
        limit: DEFAULT_PAGE_LIMIT,
        before: pageParam as string | undefined,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => {
      if (!lastPage || !lastPage.hasMore || !lastPage.messages || lastPage.messages.length === 0) {
        return undefined;
      }

      // Find the oldest message timestamp in this page batch to use as the `before` cursor
      const oldestMessage = lastPage.messages.reduce((oldest, current) => {
        const oldestTime = new Date(oldest.createdAt).getTime();
        const currentTime = new Date(current.createdAt).getTime();
        return currentTime < oldestTime ? current : oldest;
      }, lastPage.messages[0]);

      return oldestMessage?.createdAt;
    },
    enabled: !!conversationId,
    staleTime: 1000 * 10, // 10 seconds
  });
}
