import { useQuery } from '@tanstack/react-query';
import { conversationService } from '@/services/api/conversation.service';
import { QUERY_KEYS } from '@/lib/constants';
import { Conversation } from '@/types/conversation.types';

export function useConversations() {
  return useQuery<Conversation[]>({
    queryKey: QUERY_KEYS.CONVERSATIONS.ALL,
    queryFn: () => conversationService.getConversations(),
    staleTime: 1000 * 30, // 30s
  });
}
