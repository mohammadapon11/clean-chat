'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useUserSearch } from '@/hooks/useUserSearch';
import { useCreateConversation } from '@/hooks/useCreateConversation';
import { useConversations } from '@/hooks/useConversations';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { Search, X, Loader2, UserPlus, AlertCircle, MessageSquare } from 'lucide-react';
import { User } from '@/types/auth.types';

interface NewDirectChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NewDirectChatModal({ isOpen, onClose }: NewDirectChatModalProps) {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const { users, isLoading: isSearching, isSearchActive } = useUserSearch(searchTerm);
  const { mutate: createConversation, isPending: isCreating } = useCreateConversation();
  const { data: conversations = [] } = useConversations();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleClose = React.useCallback(() => {
    setSearchTerm('');
    setSelectedUserId(null);
    setActionError(null);
    onClose();
  }, [onClose]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  // Filter out current user from search results
  const filteredUsers = users.filter((u: User) => u._id !== currentUser?._id);

  const handleSelectUser = (targetUser: User) => {
    setActionError(null);
    setSelectedUserId(targetUser._id);

    // Check if a 1-on-1 conversation with this user already exists
    const existingConv = conversations.find(
      (c) => c.type === 'direct' && c.participant?._id === targetUser._id
    );

    if (existingConv) {
      onClose();
      router.push(`/chat/${existingConv._id}`);
      return;
    }

    createConversation(targetUser._id, {
      onSuccess: () => {
        onClose();
      },
      onError: (err) => {
        setSelectedUserId(null);
        setActionError(err.message || 'Failed to start conversation. Please try again.');
      },
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 id="modal-title" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                New Conversation
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Find a user by name or phone to start chatting
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            aria-label="Close dialog"
            className="h-8 w-8 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Search Input */}
        <div className="pt-4 pb-3">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              autoFocus
              placeholder="Search by name or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50/50 py-2.5 pl-10 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-3 p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Error Alert */}
        {actionError && (
          <div
            role="alert"
            className="mb-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <p>{actionError}</p>
          </div>
        )}

        {/* Search Results List */}
        <div className="flex-1 overflow-y-auto min-h-[220px] max-h-[360px] space-y-1 pr-1">
          {isSearching ? (
            <div className="flex h-48 flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-500">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-500" />
              <p className="text-xs font-medium">Searching users...</p>
            </div>
          ) : !isSearchActive ? (
            <div className="flex h-48 flex-col items-center justify-center text-center p-6 text-zinc-400 dark:text-zinc-500">
              <Search className="h-8 w-8 mb-2 stroke-[1.5]" />
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Search for someone
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 max-w-[220px]">
                Type a name (e.g. Ada) or phone number to find registered users.
              </p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center p-6 text-zinc-400 dark:text-zinc-500">
              <MessageSquare className="h-8 w-8 mb-2 stroke-[1.5] text-zinc-300 dark:text-zinc-600" />
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No users found
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                No users matching &quot;{searchTerm.trim()}&quot; were found.
              </p>
            </div>
          ) : (
            filteredUsers.map((targetUser: User) => {
              const isTargetLoading = isCreating && selectedUserId === targetUser._id;
              return (
                <button
                  key={targetUser._id}
                  type="button"
                  disabled={isCreating}
                  onClick={() => handleSelectUser(targetUser)}
                  className="w-full flex items-center justify-between p-3 rounded-xl text-left transition-all duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 select-none cursor-pointer disabled:opacity-60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={targetUser.name} size="md" />
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {targetUser.name}
                      </h4>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {targetUser.phone}
                      </p>
                    </div>
                  </div>

                  {isTargetLoading && (
                    <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-500 shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
