import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { groupService } from '@/services/api/group.service';
import { QUERY_KEYS } from '@/lib/constants';
import { Conversation, GroupConversation } from '@/types/conversation.types';

interface UseGroupActionsOptions {
  groupId: string;
}

export function useGroupActions({ groupId }: UseGroupActionsOptions) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { user: currentUser } = useAuth();

  // Helper to update a group in the conversations cache
  const updateGroupInCache = (updatedGroup: GroupConversation) => {
    queryClient.setQueryData<Conversation[]>(
      QUERY_KEYS.CONVERSATIONS.ALL,
      (oldConversations = []) =>
        oldConversations.map((conv) => (conv._id === updatedGroup._id ? updatedGroup : conv))
    );
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONVERSATIONS.ALL });
  };

  // 1. Rename Group Mutation
  const renameGroupMutation = useMutation<GroupConversation, Error, string>({
    mutationFn: (name: string) => groupService.renameGroup(groupId, { name }),
    onSuccess: (updatedGroup) => {
      updateGroupInCache(updatedGroup);
    },
  });

  // 2. Add Participants Mutation
  const addParticipantsMutation = useMutation<GroupConversation, Error, string[]>({
    mutationFn: (userIds: string[]) => groupService.addParticipants(groupId, { userIds }),
    onSuccess: (updatedGroup) => {
      updateGroupInCache(updatedGroup);
    },
  });

  // 3. Promote Admin Mutation
  const promoteAdminMutation = useMutation<GroupConversation, Error, string>({
    mutationFn: (userId: string) => groupService.promoteAdmin(groupId, { userId }),
    onSuccess: (updatedGroup) => {
      updateGroupInCache(updatedGroup);
    },
  });

  // 4. Remove Participant Mutation
  const removeParticipantMutation = useMutation<GroupConversation, Error, string>({
    mutationFn: (userId: string) => groupService.removeParticipant(groupId, userId),
    onSuccess: (updatedGroup) => {
      updateGroupInCache(updatedGroup);
    },
  });

  // 5. Leave Group Mutation
  const leaveGroupMutation = useMutation<GroupConversation, Error, void>({
    mutationFn: async () => {
      if (!currentUser?._id) throw new Error('Not authenticated');
      return groupService.removeParticipant(groupId, currentUser._id);
    },
    onSuccess: () => {
      // Remove group from conversations cache
      queryClient.setQueryData<Conversation[]>(
        QUERY_KEYS.CONVERSATIONS.ALL,
        (oldConversations = []) => oldConversations.filter((conv) => conv._id !== groupId)
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONVERSATIONS.ALL });
      // Redirect to main chat view
      router.push('/chat');
    },
  });

  return {
    renameGroup: renameGroupMutation.mutate,
    isRenaming: renameGroupMutation.isPending,
    renameError: renameGroupMutation.error,

    addParticipants: addParticipantsMutation.mutate,
    isAddingParticipants: addParticipantsMutation.isPending,
    addParticipantsError: addParticipantsMutation.error,

    promoteAdmin: promoteAdminMutation.mutate,
    isPromoting: promoteAdminMutation.isPending,
    promoteError: promoteAdminMutation.error,

    removeParticipant: removeParticipantMutation.mutate,
    isRemoving: removeParticipantMutation.isPending,
    removeError: removeParticipantMutation.error,

    leaveGroup: leaveGroupMutation.mutate,
    isLeaving: leaveGroupMutation.isPending,
    leaveError: leaveGroupMutation.error,
  };
}
