import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { groupService } from '@/services/api/group.service';
import { QUERY_KEYS } from '@/lib/constants';
import { CreateGroupPayload, Conversation, GroupConversation } from '@/types/conversation.types';

export function useCreateGroup() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation<GroupConversation, Error, CreateGroupPayload>({
    mutationFn: (payload: CreateGroupPayload) => groupService.createGroup(payload),
    onSuccess: (newGroup: GroupConversation) => {
      // 1. Update conversations list cache immediately
      queryClient.setQueryData<Conversation[]>(
        QUERY_KEYS.CONVERSATIONS.ALL,
        (oldConversations = []) => {
          const exists = oldConversations.some((c) => c._id === newGroup._id);
          if (exists) {
            return oldConversations.map((c) => (c._id === newGroup._id ? newGroup : c));
          }
          return [newGroup, ...oldConversations];
        }
      );

      // 2. Invalidate to ensure background consistency
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONVERSATIONS.ALL });

      // 3. Navigate directly to the new group conversation
      router.push(`/chat/${newGroup._id}`);
    },
  });
}
