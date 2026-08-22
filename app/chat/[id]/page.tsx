'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useConversations } from '@/hooks/useConversations';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { ArrowLeft, ShieldCheck, Info } from 'lucide-react';
import { Conversation, GroupConversation } from '@/types/conversation.types';
import { MessageFeed } from '@/components/message/MessageFeed';
import { MessageInput } from '@/components/message/MessageInput';
import { GroupDetailsModal } from '@/components/conversation/GroupDetailsModal';

export default function ActiveConversationPage() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params?.id as string;
  const { data: conversations = [], isLoading } = useConversations();
  const [isGroupDetailsOpen, setIsGroupDetailsOpen] = useState(false);

  const conversation = conversations.find((c: Conversation) => c._id === conversationId);

  const isGroup = conversation?.type === 'group';
  const name = isGroup
    ? conversation.name
    : conversation?.participant?.name || conversation?.participant?.phone || 'Conversation';
  const subtitle = isGroup
    ? `${conversation.participants?.length || 0} participants`
    : conversation?.participant?.phone || 'Direct Chat';

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white dark:bg-zinc-950">
      {/* Active Conversation Header */}
      <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white/80 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80 shrink-0">
        <div
          className={`flex items-center gap-3 min-w-0 ${
            isGroup ? 'cursor-pointer hover:opacity-85 transition-opacity' : ''
          }`}
          onClick={() => {
            if (isGroup) setIsGroupDetailsOpen(true);
          }}
        >
          {/* Mobile Back Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              router.push('/chat');
            }}
            aria-label="Back to conversations"
            className="md:hidden h-9 w-9 text-zinc-600 dark:text-zinc-400"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <Avatar name={name} isGroup={isGroup} size="md" />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {isLoading && !conversation ? 'Loading...' : name}
              </h2>
              {isGroup && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  <ShieldCheck className="h-3 w-3" /> Group
                </span>
              )}
            </div>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          </div>
        </div>

        {/* Group Info Action Button */}
        {isGroup && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsGroupDetailsOpen(true)}
            title="Group info & members"
            aria-label="Group info & members"
            className="h-9 w-9 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 dark:text-zinc-400 dark:hover:text-blue-400 dark:hover:bg-blue-950/50"
          >
            <Info className="h-4 w-4" />
          </Button>
        )}
      </header>

      {/* Message Feed Area */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <MessageFeed key={conversationId} conversationId={conversationId} conversation={conversation} />
      </div>

      {/* Message Composer */}
      <div className="shrink-0">
        <MessageInput key={conversationId} conversationId={conversationId} />
      </div>

      {/* Group Details Modal */}
      {isGroup && conversation && (
        <GroupDetailsModal
          isOpen={isGroupDetailsOpen}
          onClose={() => setIsGroupDetailsOpen(false)}
          conversation={conversation as GroupConversation}
        />
      )}
    </div>
  );
}
