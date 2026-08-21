import { User } from './auth.types';

export interface LastMessage {
  _id?: string;
  text?: string;
  sender?: string | User;
  createdAt?: string;
}

export interface DirectConversation {
  _id: string;
  type: 'direct';
  participant: User;
  lastMessage?: LastMessage;
  createdAt?: string;
  updatedAt: string;
}

export interface GroupConversation {
  _id: string;
  type: 'group';
  name: string;
  createdBy: string;
  admins: string[];
  participants: User[];
  lastMessage?: LastMessage;
  createdAt?: string;
  updatedAt: string;
}

export type Conversation = DirectConversation | GroupConversation;

export interface ConversationsResponse {
  data: Conversation[];
}

export interface StartDirectConversationPayload {
  userId: string;
}

export interface StartDirectConversationResponse {
  _id: string;
  participants: string[];
  createdAt: string;
}

export interface CreateGroupPayload {
  name: string;
  participantIds: string[];
}

export interface AddParticipantsPayload {
  userIds: string[];
}

export interface PromoteAdminPayload {
  userId: string;
}

export interface RenameGroupPayload {
  name: string;
}
