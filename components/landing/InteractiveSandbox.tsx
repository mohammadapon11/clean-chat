'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import {
  SendHorizontal,
  Bot,
  ShieldCheck,
  Volume2,
  VolumeX,
  ArrowDown,
  RotateCcw,
  CheckCheck,
} from 'lucide-react';
import { formatMessageTime } from '@/lib/formatters';
import { notificationSound } from '@/lib/notification-sound';

interface SandboxMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isSelf: boolean;
}

interface SandboxChat {
  id: string;
  name: string;
  type: 'direct' | 'group';
  participantsCount?: number;
  messages: SandboxMessage[];
}

const INITIAL_CHATS: SandboxChat[] = [
  {
    id: 'chat-1',
    name: 'Ada Lovelace',
    type: 'direct',
    messages: [
      {
        id: 'msg-1',
        senderId: 'ada',
        senderName: 'Ada Lovelace',
        text: 'Welcome to Clean Chat! You can test real-time interactions right here.',
        timestamp: '2026-08-22T10:00:00',
        isSelf: false,
      },
      {
        id: 'msg-2',
        senderId: 'self',
        senderName: 'You',
        text: 'Testing the interactive sandbox. The message feed looks very clean.',
        timestamp: '2026-08-22T10:03:00',
        isSelf: true,
      },
      {
        id: 'msg-3',
        senderId: 'ada',
        senderName: 'Ada Lovelace',
        text: 'Try sending a new message or click "Simulate Incoming Reply" above to test the auto-scroll and audio notifications.',
        timestamp: '2026-08-22T10:05:00',
        isSelf: false,
      },
    ],
  },
  {
    id: 'chat-2',
    name: 'Core Engineering Group',
    type: 'group',
    participantsCount: 4,
    messages: [
      {
        id: 'gmsg-1',
        senderId: 'alan',
        senderName: 'Alan Turing',
        text: 'The Socket.IO normalizer handles inconsistent payloads without data hallucination.',
        timestamp: '2026-08-22T09:42:00',
        isSelf: false,
      },
      {
        id: 'gmsg-2',
        senderId: 'grace',
        senderName: 'Grace Hopper',
        text: 'TanStack Query infinite cache updates on message arrival in O(1) time.',
        timestamp: '2026-08-22T09:50:00',
        isSelf: false,
      },
      {
        id: 'gmsg-3',
        senderId: 'self',
        senderName: 'You',
        text: 'Smart scroll-lock keeps viewport stable when reading history.',
        timestamp: '2026-08-22T09:56:00',
        isSelf: true,
      },
    ],
  },
];

const SIMULATED_RESPONSES = [
  'WebSocket handshake is active and synchronized with TanStack Query.',
  'Auto-scroll pinned to newest message while preserving scroll position on history reads.',
  'Payload normalized with strict type validation before mutating the query cache.',
  'Group governance allows multi-admin elevation, member invitations, and voluntary exit.',
  'Web Audio notifications pre-decoded into memory for zero-latency playback.',
];

export function InteractiveSandbox() {
  const [chats, setChats] = useState<SandboxChat[]>(INITIAL_CHATS);
  const [activeChatId, setActiveChatId] = useState<string>('chat-1');
  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showScrollBottom, setShowScrollBottom] = useState<boolean>(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0];

  const scrollToBottom = useCallback((smooth = true) => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'instant',
      });
    }
  }, []);

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollHeight, scrollTop, clientHeight } = scrollRef.current;
    setShowScrollBottom(scrollHeight - scrollTop - clientHeight > 100);
  }, []);

  useEffect(() => {
    scrollToBottom(false);
  }, [activeChatId, scrollToBottom]);

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text) return;

    const newMessage: SandboxMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'self',
      senderName: 'You',
      text,
      timestamp: new Date().toISOString(),
      isSelf: true,
    };

    setChats((prev) =>
      prev.map((c) => (c.id === activeChatId ? { ...c, messages: [...c.messages, newMessage] } : c))
    );
    setInputText('');

    setTimeout(() => {
      scrollToBottom(true);
    }, 40);
  };

  const triggerSimulatedReply = () => {
    if (isTyping) return;
    setIsTyping(true);

    const sender =
      activeChat.type === 'direct'
        ? { id: 'ada', name: 'Ada Lovelace' }
        : Math.random() > 0.5
        ? { id: 'alan', name: 'Alan Turing' }
        : { id: 'grace', name: 'Grace Hopper' };

    const randomText =
      SIMULATED_RESPONSES[Math.floor(Math.random() * SIMULATED_RESPONSES.length)];

    setTimeout(() => {
      setIsTyping(false);
      const incoming: SandboxMessage = {
        id: `sim-${Date.now()}`,
        senderId: sender.id,
        senderName: sender.name,
        text: randomText,
        timestamp: new Date().toISOString(),
        isSelf: false,
      };

      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, messages: [...c.messages, incoming] } : c
        )
      );

      if (soundEnabled) {
        notificationSound.play(`sandbox-${Date.now()}`);
      }

      setTimeout(() => {
        scrollToBottom(true);
      }, 40);
    }, 1100);
  };

  const resetSandbox = () => {
    setChats(INITIAL_CHATS);
    setIsTyping(false);
    setInputText('');
  };

  return (
    <div className="w-full max-w-5xl mx-auto rounded-2xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-xl shadow-zinc-950/5 overflow-hidden transition-colors">
      {/* Sandbox Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/80">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Interactive Chat Simulator
          </span>
          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">&bull;</span>
          <span className="hidden sm:inline text-xs text-zinc-500 dark:text-zinc-400">
            Live preview of core features
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={triggerSimulatedReply}
            disabled={isTyping}
            aria-label="Simulate an incoming message reply"
            className="text-xs gap-1.5 h-8 px-3 rounded-lg border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
          >
            <Bot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>{isTyping ? 'Typing...' : 'Simulate Reply'}</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute notification sound' : 'Unmute notification sound'}
            aria-label={soundEnabled ? 'Mute notification sound' : 'Unmute notification sound'}
            className="h-8 w-8 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-blue-600 dark:text-blue-400" /> : <VolumeX className="h-4 w-4" />}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={resetSandbox}
            title="Reset sandbox messages"
            aria-label="Reset sandbox messages"
            className="h-8 w-8 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Simulator Layout Container */}
      <div className="grid grid-cols-1 md:grid-cols-12 h-[490px] bg-white dark:bg-zinc-950">
        {/* Left Column: Channels & Context */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 p-2.5 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-1">
            <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Demo Channels
            </p>
            {chats.map((chat) => {
              const isSelected = chat.id === activeChatId;
              const lastMsg = chat.messages[chat.messages.length - 1];
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => setActiveChatId(chat.id)}
                  aria-pressed={isSelected}
                  className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isSelected
                      ? 'bg-blue-50/90 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-medium border border-blue-200/80 dark:border-blue-800/60 shadow-2xs'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300 border border-transparent'
                  }`}
                >
                  <Avatar name={chat.name} isGroup={chat.type === 'group'} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {chat.name}
                      </span>
                      {lastMsg && (
                        <span className="text-[10px] text-zinc-400 shrink-0 font-normal">
                          {formatMessageTime(lastMsg.timestamp)}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {lastMsg ? lastMsg.text : 'No messages'}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed shadow-2xs mt-2">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">Live Feature Test:</span>{' '}
            Type in the input below, test Enter-to-send, and trigger bot replies to see smart scroll behavior.
          </div>
        </div>

        {/* Right Column: Active Chat Feed & Composer */}
        <div className="md:col-span-8 flex flex-col h-full bg-white dark:bg-zinc-950 relative min-h-0">
          {/* Channel Header */}
          <div className="flex h-13 items-center justify-between px-4 border-b border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar name={activeChat.name} isGroup={activeChat.type === 'group'} size="xs" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    {activeChat.name}
                  </h4>
                  {activeChat.type === 'group' && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-medium bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      <ShieldCheck className="h-2.5 w-2.5" /> Group
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-zinc-400 truncate">
                  {activeChat.type === 'group'
                    ? `${activeChat.participantsCount} members`
                    : 'Direct Conversation'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-medium">Socket Synced</span>
            </div>
          </div>

          {/* Message Feed Area */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 bg-zinc-50/30 dark:bg-zinc-950/30 min-h-0"
          >
            {activeChat.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex w-full ${msg.isSelf ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${
                    msg.isSelf ? 'items-end' : 'items-start'
                  }`}
                >
                  {!msg.isSelf && activeChat.type === 'group' && (
                    <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mb-0.5 ml-1">
                      {msg.senderName}
                    </span>
                  )}
                  <div
                    className={`px-3.5 py-2 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                      msg.isSelf
                        ? 'bg-blue-600 text-white rounded-br-xs'
                        : 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 rounded-bl-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    <div
                      className={`flex items-center justify-end gap-1 mt-1 text-[9px] select-none ${
                        msg.isSelf ? 'text-blue-100/80' : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      <span>{formatMessageTime(msg.timestamp)}</span>
                      {msg.isSelf && <CheckCheck className="h-3 w-3" />}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 w-fit text-[11px] text-zinc-500 animate-in fade-in duration-150">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:0.3s]" />
                <span className="ml-1 text-[10px] font-medium">Someone is typing...</span>
              </div>
            )}
          </div>

          {/* Floating Scroll to Bottom Button */}
          {showScrollBottom && (
            <button
              type="button"
              onClick={() => scrollToBottom(true)}
              aria-label="Scroll to latest messages"
              className="absolute bottom-16 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-zinc-700 shadow-md border border-zinc-200 hover:bg-zinc-50 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700 transition-transform active:scale-95"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Message Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-2 p-2.5 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type a message..."
              aria-label="Type message in sandbox"
              className="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 px-3.5 py-2 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
            <Button
              type="submit"
              variant="primary"
              size="icon"
              disabled={!inputText.trim()}
              aria-label="Send message"
              className="h-9 w-9 rounded-xl shrink-0 transition-all"
            >
              <SendHorizontal className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
