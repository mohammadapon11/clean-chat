import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { conversationService } from '@/services/api/conversation.service';
import { QUERY_KEYS } from '@/lib/constants';

export function useCreateConversation() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (userId: string) => conversationService.createDirectConversation(userId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONVERSATIONS.ALL });
      router.push(`/chat/${data._id}`);
    },
  });
}
