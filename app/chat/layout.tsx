'use client';

import React, { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, isLoading } = useAuth();

  const hasActiveConversation = !!params?.id;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-500" />
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Restoring session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white dark:bg-zinc-950">
      {/* Sidebar: Full screen on mobile when no chat is active; fixed width on desktop */}
      <div
        className={cn(
          'h-full w-full md:w-80 lg:w-96 shrink-0',
          hasActiveConversation ? 'hidden md:flex' : 'flex'
        )}
      >
        <ChatSidebar />
      </div>

      {/* Main Chat Area: Full screen on mobile when chat is active; flex on desktop */}
      <main
        className={cn(
          'flex-1 h-full overflow-hidden flex-col bg-zinc-50 dark:bg-zinc-950',
          hasActiveConversation ? 'flex' : 'hidden md:flex'
        )}
      >
        {children}
      </main>
    </div>
  );
}
