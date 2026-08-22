'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { InteractiveSandbox } from '@/components/landing/InteractiveSandbox';
import { FeaturesSection } from '@/components/landing/FeaturesSection';
import { ArchitectureSection } from '@/components/landing/ArchitectureSection';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { Button } from '@/components/common/Button';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Radio,
  Users,
  Volume2,
} from 'lucide-react';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Navigation Header */}
      <LandingHeader />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
          {/* Subtle Ambient Lighting */}
          <div
            className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[420px] w-[600px] -translate-x-1/2 bg-gradient-to-tr from-blue-600/15 via-indigo-500/15 to-violet-500/10 blur-[100px] rounded-full"
            aria-hidden="true"
          />

          <div className="max-w-4xl mx-auto text-center">
            {/* Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 shadow-2xs mb-6 backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-zinc-700 dark:text-zinc-300">
                Next.js 16 &bull; Socket.IO &bull; TanStack Query
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.15]">
              Real-time messaging, <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                engineered for reliability.
              </span>
            </h1>

            {/* Subheading */}
            <p className="mt-4 sm:mt-5 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed">
              A responsive chat application featuring 1-on-1 direct conversations, multi-participant group governance with admin elevation, strict WebSocket payload normalization, and intelligent scroll locking.
            </p>

            {/* Action Buttons */}
            <div className="mt-7 sm:mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link href={isAuthenticated ? '/chat' : '/login'}>
                <Button
                  size="lg"
                  variant="primary"
                  className="h-11 px-6 text-xs sm:text-sm font-medium rounded-xl shadow-xs gap-2 transition-all hover:bg-blue-700 active:scale-[0.99]"
                >
                  <span>{isAuthenticated ? `Open App as ${user?.name?.split(' ')[0]}` : 'Launch Chat App'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <a href="#interactive-demo">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 px-5 text-xs sm:text-sm font-medium rounded-xl border-zinc-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xs gap-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Try Live Simulator</span>
                </Button>
              </a>
            </div>

            {/* Feature Metrics Chips */}
            <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              {[
                { label: 'Socket.IO', value: 'Real-Time Sync', icon: Radio },
                { label: 'Direct & Group', value: 'Multi-Role Chat', icon: Users },
                { label: 'Web Audio', value: 'Instant Chimes', icon: Volume2 },
                { label: 'Type Safety', value: 'Strict Contracts', icon: ShieldCheck },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white/80 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col items-center justify-center text-center shadow-2xs"
                  >
                    <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400 mb-1" />
                    <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {item.value}
                    </span>
                    <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive Live Chat Sandbox Section */}
        <section
          id="interactive-demo"
          className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-zinc-100/50 dark:bg-zinc-900/30 border-y border-zinc-200/70 dark:border-zinc-800/70"
        >
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 mb-3">
                <Sparkles className="h-3 w-3" />
                Live Demo Playground
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                Test the chat application live
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                Interact with the live simulator below: switch channels, compose messages, trigger simulated replies, and test smart auto-scroll before signing in.
              </p>
            </div>

            <InteractiveSandbox />
          </div>
        </section>

        {/* Feature Cards Grid Section */}
        <FeaturesSection />

        {/* Technical Architecture & Protocol Section */}
        <div className="bg-zinc-100/40 dark:bg-zinc-900/20 border-y border-zinc-200/70 dark:border-zinc-800/70">
          <ArchitectureSection />
        </div>

        {/* Final CTA Banner */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 sm:p-12 text-white shadow-xl shadow-blue-600/10 text-center relative overflow-hidden">
            <div className="relative z-10 max-w-xl mx-auto">
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Ready to explore the full application?
              </h3>
              <p className="mt-2.5 text-xs sm:text-sm text-blue-100 leading-relaxed">
                Sign in with your phone number to test real-time 1-on-1 messaging, create multi-member groups, and inspect live WebSocket synchronization across browser tabs.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/login">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-10.5 px-6 text-xs sm:text-sm font-semibold rounded-xl bg-white text-blue-900 hover:bg-blue-50 shadow-xs gap-2"
                  >
                    <span>Sign In & Test</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>

                <a
                  href="https://frontend-task-chatapp.onrender.com/docs/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    size="lg"
                    variant="ghost"
                    className="h-10.5 px-5 text-xs sm:text-sm font-medium rounded-xl text-white hover:bg-white/10"
                  >
                    <span>API Swagger Docs</span>
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
}
