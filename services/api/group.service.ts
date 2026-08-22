import { apiClient } from './client';
import {
  AddParticipantsPayload,
  CreateGroupPayload,
  GroupConversation,
  PromoteAdminPayload,
  RenameGroupPayload,
} from '@/types/conversation.types';

export const groupService = {
  /**
   * Creates a new group conversation.
   * POST /conversations/group
   * Note: The creator is automatically added as admin and participant.
   * Requires at least 2 participant IDs (minimum 3 members total).
   */
  async createGroup(payload: CreateGroupPayload): Promise<GroupConversation> {
    return apiClient.post<GroupConversation>('/conversations/group', payload);
  },

  /**
   * Adds one or more participants to an existing group (Admin only).
   * POST /conversations/{id}/participants
   */
  async addParticipants(
    conversationId: string,
    payload: AddParticipantsPayload
  ): Promise<GroupConversation> {
    return apiClient.post<GroupConversation>(
      `/conversations/${conversationId}/participants`,
      payload
    );
  },

  /**
   * Promotes an existing group member to Admin (Admin only).
   * POST /conversations/{id}/admins
   */
  async promoteAdmin(
    conversationId: string,
    payload: PromoteAdminPayload
  ): Promise<GroupConversation> {
    return apiClient.post<GroupConversation>(
      `/conversations/${conversationId}/admins`,
      payload
    );
  },

  /**
   * Renames a group conversation (Admin only).
   * PATCH /conversations/{id}
   */
  async renameGroup(
    conversationId: string,
    payload: RenameGroupPayload
  ): Promise<GroupConversation> {
    return apiClient.patch<GroupConversation>(
      `/conversations/${conversationId}`,
      payload
    );
  },

  /**
   * Removes a member from a group (Admin only) or leaves a group (if userId is current user).
   * DELETE /conversations/{id}/participants/{userId}
   */
  async removeParticipant(
    conversationId: string,
    userId: string
  ): Promise<GroupConversation> {
    return apiClient.delete<GroupConversation>(
      `/conversations/${conversationId}/participants/${userId}`
    );
  },
};
