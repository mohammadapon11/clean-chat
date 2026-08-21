'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Conversation } from '@/types/conversation.types';
import { Avatar } from '@/components/common/Avatar';
import { formatConversationTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';

interface ConversationItemProps {
  conversation: Conversation;
}

export function ConversationItem({ conversation }: ConversationItemProps) {
  const router = useRouter();
  const params = useParams();
  const activeId = params?.id as string | undefined;
  const isSelected = activeId === conversation._id;

  const isGroup = conversation.type === 'group';
  const name = isGroup
    ? conversation.name
    : conversation.participant?.name || conversation.participant?.phone || 'Unknown User';

  const lastMessageText = conversation.lastMessage?.text || 'No messages yet';
  const timestamp = conversation.lastMessage?.createdAt || conversation.updatedAt;
  const formattedTime = formatConversationTime(timestamp);

  const handleClick = () => {
    router.push(`/chat/${conversation._id}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'w-full flex items-center gap-3.5 p-3 rounded-xl text-left transition-all duration-150 select-none cursor-pointer',
        'hover:bg-zinc-100 dark:hover:bg-zinc-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        isSelected
          ? 'bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 hover:bg-blue-50 dark:hover:bg-blue-950/50'
          : 'text-zinc-900 dark:text-zinc-100'
      )}
    >
      <Avatar name={name} isGroup={isGroup} size="md" />

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <h3
            className={cn(
              'truncate text-sm font-medium',
              isSelected ? 'font-semibold text-blue-900 dark:text-blue-100' : 'text-zinc-900 dark:text-zinc-100'
            )}
          >
            {name}
          </h3>
          {formattedTime && (
            <span
              className={cn(
                'text-[11px] shrink-0 font-normal',
                isSelected ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-zinc-400 dark:text-zinc-500'
              )}
            >
              {formattedTime}
            </span>
          )}
        </div>

        <p
          className={cn(
            'truncate text-xs mt-0.5',
            isSelected
              ? 'text-blue-700/80 dark:text-blue-300/80'
              : 'text-zinc-500 dark:text-zinc-400'
          )}
        >
          {lastMessageText}
        </p>
      </div>
    </button>
  );
}
