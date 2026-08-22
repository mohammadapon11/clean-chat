'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserSearch } from '@/hooks/useUserSearch';
import { useGroupActions } from '@/hooks/useGroupActions';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import {
  X,
  ShieldCheck,
  Crown,
  UserPlus,
  UserMinus,
  Edit2,
  Check,
  LogOut,
  AlertCircle,
  Loader2,
  Search,
} from 'lucide-react';
import { GroupConversation } from '@/types/conversation.types';
import { User } from '@/types/auth.types';
import { formatConversationTime } from '@/lib/formatters';

interface GroupDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversation: GroupConversation;
}

export function GroupDetailsModal({ isOpen, onClose, conversation }: GroupDetailsModalProps) {
  const { user: currentUser } = useAuth();
  const [isEditingName, setIsEditingName] = useState(false);
  const [newGroupName, setNewGroupName] = useState(conversation.name);
  const [isAddingMembers, setIsAddingMembers] = useState(false);
  const [memberSearchTerm, setMemberSearchTerm] = useState('');
  const [selectedNewUsers, setSelectedNewUsers] = useState<User[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  const { users: searchUsers, isLoading: isSearching } = useUserSearch(memberSearchTerm);
  const {
    renameGroup,
    isRenaming,
    addParticipants,
    isAddingParticipants,
    promoteAdmin,
    isPromoting,
    removeParticipant,
    isRemoving,
    leaveGroup,
    isLeaving,
  } = useGroupActions({ groupId: conversation._id });

  // Check if current user is an admin
  const isAdmin = !!currentUser && (conversation.admins?.includes(currentUser._id) ?? false);

  const handleClose = useCallback(() => {
    setIsEditingName(false);
    setIsAddingMembers(false);
    setMemberSearchTerm('');
    setSelectedNewUsers([]);
    setActionError(null);
    setShowLeaveConfirm(false);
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

  // Filter search results to exclude users already in the group
  const existingParticipantIds = new Set(conversation.participants.map((p) => p._id));
  const availableUsersToAdd = searchUsers.filter((u) => !existingParticipantIds.has(u._id));

  // 1. Handle Rename
  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed || trimmed === conversation.name) {
      setIsEditingName(false);
      return;
    }
    setActionError(null);
    renameGroup(trimmed, {
      onSuccess: () => {
        setIsEditingName(false);
      },
      onError: (err) => {
        setActionError(err.message || 'Failed to rename group');
      },
    });
  };

  // 2. Handle Add Participants
  const handleAddSelectedParticipants = () => {
    if (selectedNewUsers.length === 0) return;
    setActionError(null);
    addParticipants(
      selectedNewUsers.map((u) => u._id),
      {
        onSuccess: () => {
          setIsAddingMembers(false);
          setSelectedNewUsers([]);
          setMemberSearchTerm('');
        },
        onError: (err) => {
          setActionError(err.message || 'Failed to add participants');
        },
      }
    );
  };

  const toggleNewUserSelect = (targetUser: User) => {
    if (selectedNewUsers.some((u) => u._id === targetUser._id)) {
      setSelectedNewUsers(selectedNewUsers.filter((u) => u._id !== targetUser._id));
    } else {
      setSelectedNewUsers([...selectedNewUsers, targetUser]);
    }
  };

  // 3. Handle Promote Admin
  const handlePromoteAdmin = (userId: string) => {
    setActionError(null);
    promoteAdmin(userId, {
      onError: (err) => {
        setActionError(err.message || 'Failed to promote member');
      },
    });
  };

  // 4. Handle Remove Participant
  const handleRemoveMember = (userId: string) => {
    setActionError(null);
    removeParticipant(userId, {
      onError: (err) => {
        setActionError(err.message || 'Failed to remove member');
      },
    });
  };

  // 5. Handle Leave Group
  const handleConfirmLeave = () => {
    setActionError(null);
    leaveGroup(undefined, {
      onSuccess: () => {
        handleClose();
      },
      onError: (err) => {
        setActionError(err.message || 'Failed to leave group');
      },
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="group-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 flex flex-col max-h-[88vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={conversation.name} isGroup={true} size="lg" />
            <div className="min-w-0 flex-1">
              {isEditingName && isAdmin ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                    autoFocus
                  />
                  <Button type="submit" size="sm" variant="primary" disabled={isRenaming}>
                    {isRenaming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsEditingName(false);
                      setNewGroupName(conversation.name);
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 id="group-details-title" className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    {conversation.name}
                  </h2>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewGroupName(conversation.name);
                        setIsEditingName(true);
                      }}
                      title="Rename group"
                      aria-label="Rename group"
                      className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {conversation.participants.length} members &bull; Created{' '}
                {conversation.createdAt ? formatConversationTime(conversation.createdAt) : ''}
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            aria-label="Close dialog"
            className="h-8 w-8 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Error Alert */}
        {actionError && (
          <div
            role="alert"
            className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300 animate-in fade-in duration-150"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
              <span className="truncate">{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-red-500 hover:text-red-700 dark:hover:text-red-200 p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        {/* Members Section */}
        <div className="flex-1 overflow-y-auto min-h-0 pt-4 space-y-4">
          {/* Header Action Bar for Participants */}
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Participants ({conversation.participants.length})
            </h3>
            {isAdmin && !isAddingMembers && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAddingMembers(true)}
                className="text-xs text-blue-600 dark:text-blue-400 gap-1.5 h-7 px-2"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add Members
              </Button>
            )}
          </div>

          {/* Add Members Sub-Panel (Admin Only) */}
          {isAddingMembers && (
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 dark:border-blue-900/40 dark:bg-blue-950/20 space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-blue-900 dark:text-blue-100">
                  Select new members to add
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingMembers(false);
                    setSelectedNewUsers([]);
                    setMemberSearchTerm('');
                  }}
                  className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  Cancel
                </button>
              </div>

              {/* Search Input */}
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search by name or phone..."
                  value={memberSearchTerm}
                  onChange={(e) => setMemberSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white py-1.5 pl-8 pr-7 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  autoFocus
                />
              </div>

              {/* Selected Chips */}
              {selectedNewUsers.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {selectedNewUsers.map((u) => (
                    <span
                      key={u._id}
                      className="inline-flex items-center gap-1 rounded-full bg-blue-100 pl-2 pr-1 py-0.5 text-[11px] font-medium text-blue-800 dark:bg-blue-900/70 dark:text-blue-200"
                    >
                      <span>{u.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleNewUserSelect(u)}
                        className="p-0.5 hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Search Results */}
              <div className="max-h-32 overflow-y-auto space-y-1 bg-white dark:bg-zinc-900 rounded-lg p-1 border border-zinc-200 dark:border-zinc-800">
                {isSearching ? (
                  <div className="flex h-16 items-center justify-center text-xs text-zinc-400">
                    <Loader2 className="h-4 w-4 animate-spin mr-1.5 text-blue-600" /> Searching...
                  </div>
                ) : availableUsersToAdd.length === 0 ? (
                  <div className="flex h-16 items-center justify-center text-xs text-zinc-400">
                    {memberSearchTerm ? 'No matching users found' : 'Search to find users'}
                  </div>
                ) : (
                  availableUsersToAdd.map((u) => {
                    const isSelected = selectedNewUsers.some((sel) => sel._id === u._id);
                    return (
                      <button
                        key={u._id}
                        type="button"
                        onClick={() => toggleNewUserSelect(u)}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors ${
                          isSelected
                            ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Avatar name={u.name} size="xs" />
                          <div className="min-w-0 truncate">
                            <p className="font-medium truncate">{u.name}</p>
                            <p className="text-[10px] text-zinc-400 truncate">{u.phone}</p>
                          </div>
                        </div>
                        {isSelected && <Check className="h-3.5 w-3.5 text-blue-600" />}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Add Button */}
              <div className="flex justify-end pt-1">
                <Button
                  size="sm"
                  variant="primary"
                  disabled={selectedNewUsers.length === 0 || isAddingParticipants}
                  isLoading={isAddingParticipants}
                  onClick={handleAddSelectedParticipants}
                  className="text-xs"
                >
                  Add Selected ({selectedNewUsers.length})
                </Button>
              </div>
            </div>
          )}

          {/* Participant List */}
          <div className="space-y-1">
            {conversation.participants.map((participant) => {
              const isParticipantCreator = participant._id === conversation.createdBy;
              const isParticipantAdmin = conversation.admins?.includes(participant._id) ?? false;
              const isSelf = participant._id === currentUser?._id;

              return (
                <div
                  key={participant._id}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={participant.name} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {participant.name}
                        </span>
                        {isSelf && (
                          <span className="rounded-md bg-zinc-100 px-1.5 py-0.2 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            You
                          </span>
                        )}
                        {isParticipantCreator && (
                          <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-50 px-1.5 py-0.2 text-[10px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <Crown className="h-2.5 w-2.5" /> Creator
                          </span>
                        )}
                        {isParticipantAdmin && !isParticipantCreator && (
                          <span className="inline-flex items-center gap-0.5 rounded-md bg-blue-50 px-1.5 py-0.2 text-[10px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            <ShieldCheck className="h-2.5 w-2.5" /> Admin
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {participant.phone}
                      </p>
                    </div>
                  </div>

                  {/* Admin Actions for Participant */}
                  {isAdmin && !isSelf && (
                    <div className="flex items-center gap-1">
                      {!isParticipantAdmin && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isPromoting}
                          onClick={() => handlePromoteAdmin(participant._id)}
                          className="text-[11px] text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 h-7 px-2"
                        >
                          Make Admin
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        size="icon"
                        title="Remove member"
                        aria-label={`Remove ${participant.name} from group`}
                        disabled={isRemoving}
                        onClick={() => handleRemoveMember(participant._id)}
                        className="h-7 w-7 text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/50"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer: Leave Group Button */}
        <div className="pt-4 mt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          {showLeaveConfirm ? (
            <div className="w-full flex items-center justify-between gap-2 p-2 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900/50 animate-in fade-in duration-150">
              <span className="text-xs font-medium text-red-800 dark:text-red-200">
                Are you sure you want to leave this group?
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={handleConfirmLeave}
                  isLoading={isLeaving}
                  className="text-xs h-7 px-2.5"
                >
                  Leave
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowLeaveConfirm(false)}
                  className="text-xs h-7 px-2"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowLeaveConfirm(true)}
                className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50 gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                Leave Group
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
