import React from 'react';
import { MessageSquareDashed } from 'lucide-react';

export function EmptyChatState() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-zinc-50/50 dark:bg-zinc-950/50">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800/80 dark:text-zinc-500 shadow-inner">
        <MessageSquareDashed className="h-8 w-8" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
        No conversation selected
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        Select a conversation from the left sidebar or start a new chat to begin messaging in real time.
      </p>
    </div>
  );
}
