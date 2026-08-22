'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, ExternalLink } from 'lucide-react';

export function LandingFooter() {
  return (
    <footer className="border-t border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white shadow-2xs">
            <MessageSquare className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Clean Chat
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Senior Frontend Engineer Submission
            </p>
          </div>
        </div>

        {/* Links */}
        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-zinc-600 dark:text-zinc-400">
          <a
            href="#interactive-demo"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 rounded-sm"
          >
            Live Simulator
          </a>
          <a
            href="#features"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 rounded-sm"
          >
            Features
          </a>
          <a
            href="#architecture"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 rounded-sm"
          >
            Architecture
          </a>
          <Link
            href="/login"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 rounded-sm"
          >
            Sign In
          </Link>
          <Link
            href="/chat"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 rounded-sm"
          >
            Open App
          </Link>
          <a
            href="https://frontend-task-chatapp.onrender.com/docs/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 rounded-sm"
          >
            API Docs <ExternalLink className="h-3 w-3 text-zinc-400" />
          </a>
        </div>

        {/* Tech Stack Badge */}
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center rounded-md bg-zinc-100 dark:bg-zinc-800/80 px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-400 border border-zinc-200/60 dark:border-zinc-700/60">
            Next.js 16 • React 19 • Socket.IO
          </span>
        </div>
      </div>
    </footer>
  );
}
