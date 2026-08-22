'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserSearch } from '@/hooks/useUserSearch';
import { useCreateGroup } from '@/hooks/useCreateGroup';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { Search, X, Loader2, Users, AlertCircle, Check } from 'lucide-react';
import { User } from '@/types/auth.types';

interface NewGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NewGroupModal({ isOpen, onClose }: NewGroupModalProps) {
  const { user: currentUser } = useAuth();
  const [groupName, setGroupName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { users, isLoading: isSearching, isSearchActive } = useUserSearch(searchTerm);
  const { mutate: createGroup, isPending: isCreating } = useCreateGroup();

  const handleClose = useCallback(() => {
    setGroupName('');
    setSearchTerm('');
    setSelectedUsers([]);
    setErrorMessage(null);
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

  const toggleUserSelection = (targetUser: User) => {
    setErrorMessage(null);
    const isSelected = selectedUsers.some((u) => u._id === targetUser._id);
    if (isSelected) {
      setSelectedUsers(selectedUsers.filter((u) => u._id !== targetUser._id));
    } else {
      setSelectedUsers([...selectedUsers, targetUser]);
    }
  };

  const removeSelectedUser = (userId: string) => {
    setSelectedUsers(selectedUsers.filter((u) => u._id !== userId));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = groupName.trim();
    if (!trimmedName) {
      setErrorMessage('Please enter a group name.');
      return;
    }
    if (selectedUsers.length < 2) {
      setErrorMessage('Please select at least 2 participants (min 3 members total).');
      return;
    }

    createGroup(
      {
        name: trimmedName,
        participantIds: selectedUsers.map((u) => u._id),
      },
      {
        onSuccess: () => {
          handleClose();
        },
        onError: (err) => {
          setErrorMessage(err.message || 'Failed to create group. Please try again.');
        },
      }
    );
  };

  const isSubmitDisabled = !groupName.trim() || selectedUsers.length < 2 || isCreating;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-group-modal-title"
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
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 id="new-group-modal-title" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                New Group
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Create a group chat with 2 or more other members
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

        {/* Form Body */}
        <form onSubmit={handleCreate} className="flex flex-col flex-1 min-h-0 pt-4 space-y-3">
          {/* Group Name Input */}
          <div>
            <label htmlFor="group-name-input" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Group Name
            </label>
            <input
              id="group-name-input"
              type="text"
              required
              placeholder="e.g. Project Alpha, Family..."
              value={groupName}
              onChange={(e) => {
                setGroupName(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900"
            />
          </div>

          {/* Selected Users Chips */}
          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto py-1">
              {selectedUsers.map((u) => (
                <span
                  key={u._id}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-50 pl-2.5 pr-1.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                >
                  <span className="truncate max-w-[120px]">{u.name}</span>
                  <button
                    type="button"
                    onClick={() => removeSelectedUser(u._id)}
                    className="rounded-full p-0.5 hover:bg-blue-200/60 dark:hover:bg-blue-900/60 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Search Input for Members */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="group-user-search" className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Add Participants
              </label>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {selectedUsers.length} selected {selectedUsers.length < 2 ? '(min 2 required)' : '✓'}
              </span>
            </div>
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
              <input
                id="group-user-search"
                type="text"
                placeholder="Search users by name or phone..."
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
          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300 animate-in fade-in duration-150"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
              <p>{errorMessage}</p>
            </div>
          )}

          {/* User Search Results List */}
          <div className="flex-1 overflow-y-auto min-h-[140px] max-h-[220px] space-y-1 pr-1 border-t border-zinc-100 dark:border-zinc-800 pt-2">
            {isSearching ? (
              <div className="flex h-32 flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-500">
                <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-500" />
                <p className="text-xs font-medium">Searching users...</p>
              </div>
            ) : !isSearchActive && selectedUsers.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center text-center p-4 text-zinc-400 dark:text-zinc-500">
                <Search className="h-6 w-6 mb-1.5 stroke-[1.5]" />
                <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Search to add members
                </p>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                  Type a name or phone number to find participants.
                </p>
              </div>
            ) : isSearchActive && filteredUsers.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center text-center p-4 text-zinc-400 dark:text-zinc-500">
                <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  No users found
                </p>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                  No users matching &quot;{searchTerm.trim()}&quot; were found.
                </p>
              </div>
            ) : (
              (isSearchActive ? filteredUsers : selectedUsers).map((targetUser: User) => {
                const isSelected = selectedUsers.some((u) => u._id === targetUser._id);
                return (
                  <button
                    key={targetUser._id}
                    type="button"
                    onClick={() => toggleUserSelection(targetUser)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all duration-150 select-none cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60'
                        : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={targetUser.name} size="sm" />
                      <div className="min-w-0">
                        <h4 className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                          {targetUser.name}
                        </h4>
                        <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                          {targetUser.phone}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                        isSelected
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                          : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Submit Button */}
          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={handleClose} disabled={isCreating}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={isSubmitDisabled} isLoading={isCreating}>
              Create Group ({selectedUsers.length + 1} members)
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
