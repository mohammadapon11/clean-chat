'use client';

import React, { useState } from 'react';
import { Layers, Check, Copy } from 'lucide-react';

const ARCHITECTURE_TABS = [
  {
    id: 'socket-norm',
    title: 'Socket Normalizer',
    subtitle: 'Strict Event Contract Validation',
    code: `// lib/socket-normalizer.ts
export function normalizeSocketMessage(raw: unknown): NormalizedSocketMessageResult {
  const data = raw as RawSocketMessage;
  const messageId = data._id?.trim() || data.id?.trim();
  const conversationId = extractConversationId(data);
  const sender = extractSender(data);
  const text = typeof data.text === 'string' ? data.text : undefined;
  const createdAt = parseIsoDate(data.createdAt || data.updatedAt);

  // Strict Validation: Never invent fake text or sender!
  if (messageId && conversationId && sender !== undefined && text !== undefined) {
    return { canConstructMessage: true, message: { _id: messageId, conversationId, sender, text, createdAt } };
  }

  // Graceful targeted invalidation fallback
  return { canConstructMessage: false, message: null, conversationId };
}`,
    explanation:
      'The API socket events occasionally return varying property shapes. The normalizer enforces strict TypeScript contracts. If critical fields are missing, it triggers targeted React Query cache invalidation instead of inventing placeholder data.',
  },
  {
    id: 'query-sync',
    title: 'TanStack Query Sync',
    subtitle: 'Infinite Cache Splicing in O(1)',
    code: `// components/providers/WebSocketProvider.tsx
const handleNewMessage = (payload: unknown) => {
  const { canConstructMessage, message } = normalizeSocketMessage(payload);

  if (canConstructMessage && message) {
    // 1. Splice directly into page 0 of infinite messages cache
    queryClient.setQueryData<InfiniteData<MessagesResponse>>(
      QUERY_KEYS.MESSAGES.LIST(message.conversation),
      (old) => appendMessageDeduplicated(old, message)
    );

    // 2. Play zero-latency notification sound if from another user
    if (isFromAnotherUser(message)) {
      notificationSound.play(message._id);
    }

    // 3. Update conversation list lastMessage preview
    updateConversationLastMessage(message);
  }
};`,
    explanation:
      'Seamless multi-layer synchronization: incoming socket events immediately update the active infinite message feed cache and sidebar preview in O(1) time with full message deduplication.',
  },
  {
    id: 'audio-context',
    title: 'Web Audio Subsystem',
    subtitle: 'Autoplay Resilience & Pre-decoded Buffers',
    code: `// lib/notification-sound.ts
class NotificationSoundManager {
  private audioBuffer: AudioBuffer | null = null;

  // Unlocks Web Audio Context on first user touch/click gesture
  private initUserGestureUnlock() {
    const unlock = () => {
      this.audioContext?.resume();
      this.preloadAudio();
    };
    ['click', 'keydown', 'pointerdown'].forEach((e) =>
      window.addEventListener(e, unlock, { once: true, capture: true })
    );
  }

  public play(messageId?: string) {
    if (this.isMuted || this.hasPlayed(messageId)) return;
    this.playBufferSource(); // Zero latency instant playback
  }
}`,
    explanation:
      'Complies with strict browser autoplay policies by attaching passive interaction listeners on first touch/click, pre-decoding MP3 assets into memory buffers, and preventing duplicate chimes for already-played messages.',
  },
];

export function ArchitectureSection() {
  const [activeTab, setActiveTab] = useState<string>('socket-norm');
  const [copied, setCopied] = useState<boolean>(false);

  const selected = ARCHITECTURE_TABS.find((t) => t.id === activeTab) || ARCHITECTURE_TABS[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(selected.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="architecture" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 mb-3">
          <Layers className="h-3 w-3" />
          Technical Architecture
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Built for scale, stability, and type safety
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          A hybrid architecture combining REST for query consistency and Socket.IO for real-time dispatch.
        </p>
      </div>

      {/* Interactive Architecture Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Tabs */}
        <div className="lg:col-span-5 space-y-2.5">
          <div role="tablist" aria-label="Architecture Modules" className="space-y-2">
            {ARCHITECTURE_TABS.map((tab) => {
              const isTabActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isTabActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isTabActive
                      ? 'border-blue-500 bg-blue-50/40 dark:border-blue-500/80 dark:bg-blue-950/30 shadow-2xs'
                      : 'border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        isTabActive ? 'bg-blue-600 dark:bg-blue-400' : 'bg-zinc-300 dark:bg-zinc-700'
                      }`}
                    />
                    <h4 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {tab.title}
                    </h4>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 pl-4">
                    {tab.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800 mt-3">
            <h5 className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              Implementation Note
            </h5>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {selected.explanation}
            </p>
          </div>
        </div>

        {/* Code Snippet Viewer */}
        <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-950 p-4 sm:p-5 shadow-lg text-zinc-100 font-mono text-xs overflow-hidden relative">
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-800/80 text-zinc-400">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
              <span className="ml-2 text-[10px] text-zinc-500 font-sans font-medium">{selected.title}</span>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1 text-[11px] font-sans text-zinc-400 hover:text-zinc-100 transition-colors p-1 rounded-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
              title="Copy code"
              aria-label="Copy code to clipboard"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <pre className="overflow-x-auto p-1 text-zinc-300 text-[11px] sm:text-xs leading-relaxed scrollbar-thin">
            <code>{selected.code}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
