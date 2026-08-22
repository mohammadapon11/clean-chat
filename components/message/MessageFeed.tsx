'use client';

import React, { useMemo, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { useMessages } from '@/hooks/useMessages';
import { useAuth } from '@/hooks/useAuth';
import { MessageItem } from './MessageItem';
import { Conversation } from '@/types/conversation.types';
import { Message } from '@/types/message.types';
import { formatMessageDateGroup } from '@/lib/formatters';
import { Button } from '@/components/common/Button';
import { MessageSquare, Loader2, RefreshCw, AlertCircle, ArrowDown } from 'lucide-react';

interface MessageFeedProps {
  conversationId: string;
  conversation?: Conversation;
}

function MessageSkeleton({ isSelf }: { isSelf: boolean }) {
  return (
    <div
      className={`flex w-full my-2 px-1 ${isSelf ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`h-11 rounded-2xl animate-pulse bg-zinc-200 dark:bg-zinc-800 ${
          isSelf ? 'w-48 rounded-br-xs' : 'w-56 rounded-bl-xs'
        }`}
      />
    </div>
  );
}

export function MessageFeed({ conversationId, conversation }: MessageFeedProps) {
  const { user: currentUser } = useAuth();
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useMessages(conversationId);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);
  const previousScrollHeightRef = useRef<number>(0);
  const previousScrollTopRef = useRef<number>(0);
  const isPrependingRef = useRef<boolean>(false);
  const hasInitialScrolledRef = useRef<string | null>(null);
  const lastMessageCountRef = useRef<number>(0);
  const [showScrollBottomButton, setShowScrollBottomButton] = React.useState(false);

  // Flatten and sort messages in chronological order (oldest -> newest)
  const messages: Message[] = useMemo(() => {
    if (!data?.pages) return [];
    const map = new Map<string, Message>();
    for (const page of data.pages) {
      if (Array.isArray(page.messages)) {
        for (const msg of page.messages) {
          if (msg && msg._id) {
            map.set(msg._id, msg);
          }
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [data]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior,
      });
    }
  }, []);

  // Handle scroll position and "scroll to bottom" button visibility
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    setShowScrollBottomButton(distanceFromBottom > 200);
  }, []);

  // Initial scroll to bottom when messages are first loaded for this conversation
  useEffect(() => {
    if (!isLoading && messages.length > 0 && hasInitialScrolledRef.current !== conversationId) {
      hasInitialScrolledRef.current = conversationId;
      lastMessageCountRef.current = messages.length;
      // Immediate scroll to bottom on initial view
      scrollToBottom('instant');
    }
  }, [conversationId, isLoading, messages.length, scrollToBottom]);

  // Handle pagination scroll preservation
  const handleLoadOlder = useCallback(async () => {
    if (!hasNextPage || isFetchingNextPage) return;
    const container = scrollContainerRef.current;
    if (container) {
      previousScrollHeightRef.current = container.scrollHeight;
      previousScrollTopRef.current = container.scrollTop;
      isPrependingRef.current = true;
    }
    await fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Preserve scroll position after prepending older messages
  useLayoutEffect(() => {
    if (isPrependingRef.current && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const heightDifference = container.scrollHeight - previousScrollHeightRef.current;
      container.scrollTop = previousScrollTopRef.current + heightDifference;
      isPrependingRef.current = false;
    }
  }, [messages.length]);

  // Auto-scroll on new message append if user is near bottom or if sent by current user
  useEffect(() => {
    if (isLoading) return;

    const prevCount = lastMessageCountRef.current;
    const newCount = messages.length;
    lastMessageCountRef.current = newCount;

    // Only respond to newly added messages
    if (newCount > prevCount && prevCount > 0 && !isPrependingRef.current) {
      const latestMessage = messages[messages.length - 1];
      const senderId =
        typeof latestMessage?.sender === 'string'
          ? latestMessage.sender
          : latestMessage?.sender?._id;
      const isMyMessage = !!currentUser && senderId === currentUser._id;

      const container = scrollContainerRef.current;
      const isNearBottom = container
        ? container.scrollHeight - container.scrollTop - container.clientHeight < 180
        : true;

      if (isMyMessage || isNearBottom) {
        scrollToBottom('smooth');
      }
    }
  }, [messages, currentUser, isLoading, scrollToBottom]);

  // Helper to determine sender display name in group or direct chat
  const getSenderName = useCallback(
    (msg: Message) => {
      if (typeof msg.sender === 'object' && msg.sender?.name) {
        return msg.sender.name;
      }
      if (conversation?.type === 'group' && conversation.participants) {
        const senderId = typeof msg.sender === 'string' ? msg.sender : msg.sender?._id;
        const participant = conversation.participants.find((p) => p._id === senderId);
        if (participant?.name) return participant.name;
      }
      if (conversation?.type === 'direct' && conversation.participant?.name) {
        return conversation.participant.name;
      }
      return undefined;
    },
    [conversation]
  );

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <MessageSkeleton isSelf={false} />
        <MessageSkeleton isSelf={true} />
        <MessageSkeleton isSelf={false} />
        <MessageSkeleton isSelf={true} />
        <MessageSkeleton isSelf={false} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400 mb-3 shadow-xs">
          <AlertCircle className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Failed to load messages
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
          {error?.message || 'There was an issue fetching the message history.'}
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

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-zinc-400 dark:text-zinc-500">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 mb-3 shadow-inner">
          <MessageSquare className="h-7 w-7" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          No messages yet
        </h3>
        <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
          Send a message below to start the conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col bg-zinc-50/50 dark:bg-zinc-950/50">
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-1"
      >
        {/* Pagination: Load Older Messages Button / Spinner at top */}
        {hasNextPage && (
          <div className="flex justify-center py-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLoadOlder}
              disabled={isFetchingNextPage}
              className="text-xs text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 h-8 gap-1.5"
            >
              {isFetchingNextPage ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Loading older messages...
                </>
              ) : (
                'Load older messages'
              )}
            </Button>
          </div>
        )}

        {/* Message Stream */}
        {messages.map((message, index) => {
          const senderId =
            typeof message.sender === 'string' ? message.sender : message.sender?._id;
          const isCurrentUser = !!currentUser && senderId === currentUser._id;
          const senderName = isCurrentUser ? undefined : getSenderName(message);

          // Date Separator calculation
          const showDateSeparator =
            index === 0 ||
            new Date(messages[index - 1].createdAt).toDateString() !==
              new Date(message.createdAt).toDateString();

          const dateLabel = showDateSeparator
            ? formatMessageDateGroup(message.createdAt)
            : null;

          return (
            <React.Fragment key={message._id}>
              {showDateSeparator && dateLabel && (
                <div className="flex items-center justify-center my-3">
                  <span className="rounded-full bg-zinc-200/80 px-3 py-0.5 text-[11px] font-medium text-zinc-600 shadow-2xs dark:bg-zinc-800 dark:text-zinc-400 select-none">
                    {dateLabel}
                  </span>
                </div>
              )}

              <MessageItem
                message={message}
                isCurrentUser={isCurrentUser}
                senderName={conversation?.type === 'group' ? senderName : undefined}
                showAvatar={conversation?.type === 'group'}
              />
            </React.Fragment>
          );
        })}

        <div ref={bottomAnchorRef} className="h-px" />
      </div>

      {/* Floating Scroll to Bottom Button */}
      {showScrollBottomButton && (
        <button
          type="button"
          onClick={() => scrollToBottom('smooth')}
          aria-label="Scroll to latest messages"
          className="absolute bottom-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-700 shadow-lg border border-zinc-200 transition-all hover:bg-zinc-50 hover:scale-105 active:scale-95 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700 animate-in fade-in zoom-in-75 duration-150"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
