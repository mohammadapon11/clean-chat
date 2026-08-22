'use client';

import React from 'react';
import {
  MessageSquare,
  Users,
  Radio,
  ScrollText,
  Volume2,
  ShieldCheck,
  Zap,
  Smartphone,
} from 'lucide-react';

const FEATURES = [
  {
    id: 'realtime',
    icon: Radio,
    badge: 'Socket.IO',
    title: 'Sub-Millisecond Event Sync',
    description:
      'Bidirectional WebSocket event pipeline that updates message history and conversation metadata instantly across connected clients.',
    bullets: [
      'Automatic reconnection with exponential backoff',
      'Strict socket payload normalizer preventing phantom data',
      'Targeted TanStack Query cache updates on arrival',
    ],
  },
  {
    id: 'group',
    icon: Users,
    badge: 'Governance',
    title: 'Group Conversations & Roles',
    description:
      'Multi-participant chat architecture with role hierarchy, creator protection, and administrator actions.',
    bullets: [
      'Multi-admin promotion and creator privilege isolation',
      'Instant member additions with debounced search',
      'Admin-managed member removals and voluntary exit',
    ],
  },
  {
    id: 'autoscroll',
    icon: ScrollText,
    badge: 'Viewport',
    title: 'Smart Scroll-Lock Engine',
    description:
      'Intelligent viewport scroll management that sticks to the newest message during active conversation while preserving history reading.',
    bullets: [
      'Auto-scrolls when user is near bottom or sends a message',
      'Locks viewport position when reading earlier messages',
      'Floating quick-jump indicator with smooth return-to-bottom',
    ],
  },
  {
    id: 'audio',
    icon: Volume2,
    badge: 'Web Audio',
    title: 'Zero-Latency Audio Alerts',
    description:
      'Web Audio buffer synthesizer that pre-decodes audio assets in memory for zero-latency notification playback.',
    bullets: [
      'User-gesture unlock respecting browser autoplay policies',
      'Per-message ID deduplication prevents repeat chimes',
      'HTML5 Audio fallback for restricted runtimes',
    ],
  },
  {
    id: 'direct',
    icon: MessageSquare,
    badge: '1-on-1 Chat',
    title: 'Instant User Discovery',
    description:
      'Find registered users by phone number or name with automatic account provisioning for new contacts.',
    bullets: [
      'Debounced live user search with empty and error states',
      'Deduplicated 1-on-1 routing prevents duplicate chats',
      'Relative timestamp formatting and date separators',
    ],
  },
  {
    id: 'responsive',
    icon: Smartphone,
    badge: 'Responsive',
    title: 'Adaptive Mobile Viewport',
    description:
      'Optimized layout switching between full-screen conversation list and active chat panel on mobile devices.',
    bullets: [
      'Dynamic viewport height (dvh) prevents keyboard jump',
      'Auto-growing textarea composer with multiline support',
      'Accessible keyboard focus rings and high-contrast styling',
    ],
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 mb-3">
          <Zap className="h-3 w-3" />
          Core Features
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Engineered for dependable real-time communication
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Every component and hook is built with clean architecture, robust error boundaries, and thoughtful edge-case handling.
        </p>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.id}
              className="rounded-2xl p-5 sm:p-6 border border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400 shadow-2xs">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                    {feature.badge}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                  {feature.title}
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
                  {feature.description}
                </p>
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-800/80 pt-3.5 mt-auto">
                <ul className="space-y-1.5">
                  {feature.bullets.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-[11px] text-zinc-600 dark:text-zinc-400 leading-tight"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
