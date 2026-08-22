import React from 'react';
import { Message } from '@/types/message.types';
import { Avatar } from '@/components/common/Avatar';
import { formatMessageTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';

interface MessageItemProps {
  message: Message;
  isCurrentUser: boolean;
  senderName?: string;
  showAvatar?: boolean;
}

export function MessageItem({
  message,
  isCurrentUser,
  senderName,
  showAvatar = false,
}: MessageItemProps) {
  const formattedTime = formatMessageTime(message.createdAt);

  return (
    <div
      className={cn(
        'flex w-full items-end gap-2 my-1 px-1',
        isCurrentUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isCurrentUser && showAvatar && (
        <div className="shrink-0 mb-1">
          <Avatar name={senderName || 'User'} size="xs" />
        </div>
      )}

      <div
        className={cn(
          'flex flex-col min-w-0 max-w-[85%] sm:max-w-[75%] md:max-w-[70%]',
          isCurrentUser ? 'items-end' : 'items-start'
        )}
      >
        {!isCurrentUser && senderName && (
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1 ml-1 truncate max-w-[200px]">
            {senderName}
          </span>
        )}

        <div
          className={cn(
            'relative px-4 py-2.5 shadow-2xs transition-colors',
            isCurrentUser
              ? 'rounded-2xl rounded-br-xs bg-blue-600 text-white dark:bg-blue-600 selection:bg-blue-800 selection:text-white'
              : 'rounded-2xl rounded-bl-xs bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 selection:bg-zinc-300 dark:selection:bg-zinc-700'
          )}
        >
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed select-text">
            {message.text}
          </p>

          {formattedTime && (
            <div
              className={cn(
                'flex items-center justify-end gap-1 mt-1 text-[10px] select-none',
                isCurrentUser
                  ? 'text-blue-100/80'
                  : 'text-zinc-400 dark:text-zinc-500'
              )}
            >
              <span>{formattedTime}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
