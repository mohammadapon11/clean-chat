'use client';

import React from 'react';
import { useConversations } from '@/hooks/useConversations';
import { ConversationItem } from './ConversationItem';
import { Button } from '@/components/common/Button';
import { MessageSquarePlus, RefreshCw, AlertCircle } from 'lucide-react';
import { Conversation } from '@/types/conversation.types';

interface ConversationListProps {
  filterQuery?: string;
  onOpenNewChat: () => void;
}

function ConversationSkeleton() {
  return (
    <div className="w-full flex items-center gap-3.5 p-3 rounded-xl animate-pulse">
      <div className="h-10 w-10 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex justify-between items-center">
          <div className="h-4 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-12 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="h-3 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
    </div>
  );
}

export function ConversationList({ filterQuery = '', onOpenNewChat }: ConversationListProps) {
  const { data: conversations = [], isLoading, isError, error, refetch, isFetching } = useConversations();

  if (isLoading) {
    return (
      <div className="space-y-1 p-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <ConversationSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-64 flex-col items-center justify-center p-6 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400 mb-3">
          <AlertCircle className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Failed to load conversations
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-[220px]">
          {error?.message || 'Check your network connection and try again.'}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          isLoading={isFetching}
          className="mt-4 gap-1.5 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    );
  }

  // Filter conversations locally if a search query is entered in the sidebar search bar
  const query = filterQuery.trim().toLowerCase();
  const filteredConversations = conversations.filter((conv: Conversation) => {
    if (!query) return true;
    if (conv.type === 'group') {
      return conv.name.toLowerCase().includes(query);
    }
    const participantName = conv.participant?.name?.toLowerCase() || '';
    const participantPhone = conv.participant?.phone?.toLowerCase() || '';
    return participantName.includes(query) || participantPhone.includes(query);
  });

  // Sort by latest update / last message
  const sortedConversations = [...filteredConversations].sort((a, b) => {
    const timeA = new Date(a.lastMessage?.createdAt || a.updatedAt).getTime();
    const timeB = new Date(b.lastMessage?.createdAt || b.updatedAt).getTime();
    return timeB - timeA;
  });

  if (conversations.length === 0) {
    return (
      <div className="flex h-72 flex-col items-center justify-center text-center p-6 text-zinc-400 dark:text-zinc-500">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 mb-3 shadow-inner">
          <MessageSquarePlus className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          No conversations yet
        </h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-[200px]">
          Find registered users and start your first conversation.
        </p>
        <Button
          variant="primary"
          size="sm"
          onClick={onOpenNewChat}
          className="mt-4 text-xs font-semibold"
        >
          Start New Chat
        </Button>
      </div>
    );
  }

  if (sortedConversations.length === 0) {
    return (
      <div className="flex h-60 flex-col items-center justify-center text-center p-6 text-zinc-400 dark:text-zinc-500">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          No matching chats found
        </p>
        <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
          No active conversations match &quot;{filterQuery}&quot;.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1 p-2">
      {sortedConversations.map((conversation) => (
        <ConversationItem key={conversation._id} conversation={conversation} />
      ))}
    </div>
  );
}
