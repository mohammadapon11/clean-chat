'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { MessageSquare, ArrowRight, BookOpen, Sparkles, UserCheck } from 'lucide-react';

export function LandingHeader() {
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85 transition-colors">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          aria-label="Clean Chat Home"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs group-hover:bg-blue-700 transition-colors">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Clean Chat
            </span>
            <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 leading-none hidden sm:inline">
              Real-time Messaging
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav
          aria-label="Main Navigation"
          className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-600 dark:text-zinc-400"
        >
          <a
            href="#interactive-demo"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            Live Simulator
          </a>
          <a
            href="#features"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            Features
          </a>
          <a
            href="#architecture"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            Architecture
          </a>
          <a
            href="https://frontend-task-chatapp.onrender.com/docs/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
            API Docs
          </a>
        </nav>

        {/* CTAs */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <Link href="/chat">
              <Button size="sm" variant="primary" className="text-xs font-medium gap-1.5 h-8.5 px-3.5 rounded-lg">
                <UserCheck className="h-3.5 w-3.5" />
                <span>Open App ({user?.name?.split(' ')[0] || 'User'})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button size="sm" variant="ghost" className="text-xs text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100 h-8.5 px-3 rounded-lg">
                  Sign In
                </Button>
              </Link>
              <Link href="/chat">
                <Button size="sm" variant="primary" className="text-xs font-medium gap-1.5 h-8.5 px-3.5 rounded-lg">
                  <span>Open App</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
