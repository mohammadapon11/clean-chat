'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useSendMessage } from '@/hooks/useSendMessage';
import { SendHorizontal, Loader2, AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/common/Button';

interface MessageInputProps {
  conversationId: string;
  onMessageSent?: () => void;
}

export function MessageInput({ conversationId, onMessageSent }: MessageInputProps) {
  const [text, setText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { mutate: sendMessage, isPending } = useSendMessage(conversationId, {
    onSuccess: () => {
      setText('');
      setErrorMessage(null);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.focus();
      }
      onMessageSent?.();
    },
    onError: (err) => {
      setErrorMessage(err.message || 'Failed to send message. Please try again.');
    },
  });

  // Focus input on mount
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (errorMessage) {
      setErrorMessage(null);
    }
    // Auto-grow textarea height up to 120px
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;
    sendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSubmit = text.trim().length > 0 && !isPending;

  return (
    <div className="p-3 sm:p-4 bg-white border-t border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900">
      {errorMessage && (
        <div
          role="alert"
          className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300 animate-in fade-in duration-150"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span className="truncate">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-500 hover:text-red-700 dark:hover:text-red-200 p-0.5"
            aria-label="Dismiss error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-end gap-2"
      >
        <div className="relative flex-1">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            disabled={isPending}
            placeholder="Type a message..."
            className="w-full resize-none rounded-xl border border-zinc-300 bg-zinc-50/60 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900 max-h-30 overflow-y-auto"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="icon"
          disabled={!canSubmit}
          aria-label="Send message"
          className="h-10 w-10 shrink-0 rounded-xl transition-all"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <SendHorizontal className="h-4 w-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
