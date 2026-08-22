'use client';

import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWebSocketContext } from '@/components/providers/WebSocketProvider';
import { notificationSound } from '@/lib/notification-sound';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { ConversationList } from '@/components/conversation/ConversationList';
import { NewDirectChatModal } from '@/components/conversation/NewDirectChatModal';
import { NewGroupModal } from '@/components/conversation/NewGroupModal';
import { LogOut, Search, UserPlus, Users, X, Volume2, VolumeX } from 'lucide-react';

export function ChatSidebar() {
  const { user, logout } = useAuth();
  const { status, isConnected } = useWebSocketContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [isNewGroupModalOpen, setIsNewGroupModalOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(() => notificationSound.getMuted());

  const handleToggleSound = () => {
    const next = notificationSound.toggleMuted();
    setIsMuted(next);
  };

  const statusColor = isConnected
    ? 'bg-emerald-500 shadow-emerald-500/50'
    : status === 'connecting'
    ? 'bg-amber-500 shadow-amber-500/50 animate-pulse'
    : 'bg-red-500 shadow-red-500/50';

  const statusLabel = isConnected
    ? 'Live'
    : status === 'connecting'
    ? 'Connecting'
    : 'Offline';

  return (
    <>
      <aside className="flex h-full w-full flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 md:w-80 lg:w-96 shrink-0">
        {/* User Header */}
        <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative">
              <Avatar name={user?.name} size="md" />
              <span
                className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-zinc-900 ${statusColor} shadow-xs`}
                title={`Socket: ${statusLabel}`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {user?.name || 'User'}
                </h2>
                <span
                  className={`inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-medium ${
                    isConnected
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : status === 'connecting'
                      ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                  }`}
                >
                  {statusLabel}
                </span>
              </div>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                {user?.phone || ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggleSound}
              title={isMuted ? 'Unmute notifications' : 'Mute notifications'}
              aria-label={isMuted ? 'Unmute notification sound' : 'Mute notification sound'}
              className="h-8 w-8 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 dark:text-zinc-400 dark:hover:text-blue-400 dark:hover:bg-blue-950/50"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsNewGroupModalOpen(true)}
              title="Create a new group"
              aria-label="Create a new group"
              className="h-8 w-8 text-zinc-600 hover:text-blue-600 hover:bg-blue-50 dark:text-zinc-300 dark:hover:text-blue-400 dark:hover:bg-blue-950/50"
            >
              <Users className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsNewChatModalOpen(true)}
              title="Start a new chat"
              aria-label="Start a new chat"
              className="h-8 w-8 text-zinc-600 hover:text-blue-600 hover:bg-blue-50 dark:text-zinc-300 dark:hover:text-blue-400 dark:hover:bg-blue-950/50"
            >
              <UserPlus className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              title="Log out"
              aria-label="Log out of Clean Chat"
              className="h-8 w-8 text-zinc-500 hover:text-red-600 hover:bg-red-50 dark:text-zinc-400 dark:hover:text-red-400 dark:hover:bg-red-950/50"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search Input Bar */}
        <div className="p-3 border-b border-zinc-100 dark:border-zinc-800/60">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Filter chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:border-zinc-700/60 dark:bg-zinc-800/50 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear filter"
                className="absolute right-2.5 p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          <ConversationList
            filterQuery={searchQuery}
            onOpenNewChat={() => setIsNewChatModalOpen(true)}
          />
        </div>
      </aside>

      {/* New Direct Chat Modal */}
      <NewDirectChatModal
        isOpen={isNewChatModalOpen}
        onClose={() => setIsNewChatModalOpen(false)}
      />

      {/* New Group Modal */}
      <NewGroupModal
        isOpen={isNewGroupModalOpen}
        onClose={() => setIsNewGroupModalOpen(false)}
      />
    </>
  );
}
