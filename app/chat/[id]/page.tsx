'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useConversations } from '@/hooks/useConversations';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { ArrowLeft, MessageSquare, ShieldCheck } from 'lucide-react';
import { Conversation } from '@/types/conversation.types';

export default function ActiveConversationPage() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params?.id as string;
  const { data: conversations = [], isLoading } = useConversations();

  const conversation = conversations.find((c: Conversation) => c._id === conversationId);

  const isGroup = conversation?.type === 'group';
  const name = isGroup
    ? conversation.name
    : conversation?.participant?.name || conversation?.participant?.phone || 'Conversation';
  const subtitle = isGroup
    ? `${conversation.participants?.length || 0} participants`
    : conversation?.participant?.phone || 'Direct Chat';

  return (
    <div className="flex h-full w-full flex-col bg-white dark:bg-zinc-950">
      {/* Active Conversation Header */}
      <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white/80 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Back Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/chat')}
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
      </header>

      {/* Main Conversation Body Placeholder for Phase 3 */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-zinc-50/50 dark:bg-zinc-950/50">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shadow-inner mb-4">
          <MessageSquare className="h-8 w-8" />
        </div>
        <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
          Chat with {name}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
          Conversation initialized. Message history feed, composer, and sending logic will be connected in Phase 5.
        </p>
      </div>
    </div>
  );
}
