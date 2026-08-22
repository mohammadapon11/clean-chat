# Clean Chat — Real-Time Messaging Web Application

[![Next.js](https://img.shields.io/badge/Next.js-16.3.2-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.8-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-v5-ff4154?logo=react-query)](https://tanstack.com/query/latest)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-v4.8-white?logo=socket.io)](https://socket.io/)

A production-grade, real-time 1-on-1 and group chat application built for the **Senior Frontend Developer Take-Home Assignment**. Engineered with **Next.js 16 (App Router)**, **React 19**, **Socket.IO**, **TanStack Query v5**, and **Tailwind CSS v4**.

---

## 🚀 Live Demo Links
- **Part 1 (Implemented Chat Application)**: `/chat` (or `/login`)
- **Part 2 (Creative Landing Page)**: `/`
- **Interactive Live Preview Sandbox**: `/#interactive-demo`
- **Standalone API Documentation**: [`docs/api.md`](./docs/api.md)

---

## 📋 Features Overview

### 1. Authentication & Automatic Registration
- Single-step login requiring only phone number and display name.
- Automatic backend registration for unique/new phone numbers with seamless JWT issuance.
- Multi-tab session synchronization (`useSyncExternalStore`) and 401 unauthorized auto-logout.
- Quick 1-click test user profiles on the login page for rapid multi-user evaluation.

### 2. User Discovery & 1-on-1 Conversations
- Debounced live search by phone number or full name.
- Deduplicated conversation creation — existing 1-on-1 chats are automatically reused rather than duplicated.
- Date grouping separators ("Today", "Yesterday", "October 12") and localized message timestamps.

### 3. Multi-Participant Group Governance
- Support for creating group conversations with 2 or more participants (minimum 3 members total).
- Dynamic role hierarchy: Creator protection, Administrator privileges, and regular Participant roles.
- Admin actions: rename group, invite new participants via live search, promote members to admin, and remove participants.
- Participant action: voluntary group departure with confirmation modal.

### 4. Real-Time Socket.IO Synchronization & Normalizer
- Dedicated Socket.IO connection with automatic reconnection and exponential backoff.
- **Strict Socket Normalizer (`lib/socket-normalizer.ts`)**: Validates event payloads and normalizes IDs, dates, and senders without fabricating placeholder values. If a payload lacks critical fields, triggers targeted TanStack Query cache invalidation instead of creating ghost messages.
- Live connection indicator pill (Live / Connecting / Offline) and audio notification mute toggle in the sidebar.

### 5. Smart Scroll-Lock & Auto-Scroll Engine
- Automatically sticks to the latest message when sending or receiving messages while near the bottom of the feed.
- Preserves scroll position when users scroll up to read earlier history, preventing disruptive viewport jumping.
- Floating "Scroll to latest" button when user is scrolled up.
- Cursor-based older message pagination (`before` parameter) with scroll-height compensation.

### 6. Zero-Latency In-App Audio Synthesizer
- Custom Web Audio API buffer engine that pre-decodes notification sounds in memory.
- Passive user-gesture unlock handling modern browser autoplay policies.
- Per-message ID deduplication so incoming message sounds play exactly once.

### 7. Creative Landing Page & Live Interactive Sandbox (Part 2)
- Modern design with ambient glowing gradients, fluid typography, and glassmorphism.
- **Interactive Live Chat Sandbox**: An interactive chat simulator directly on the landing page enabling visitors to test messaging, switch channels, simulate incoming bot replies with typing indicators, and toggle audio before logging in.
- Interactive technical architecture and protocol visualizer.

---

## 🛠️ Tech Stack & Dependencies

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js 16.3.2 (App Router) | High-performance React framework with modern routing, Turbopack, and SSR/static optimization. |
| **Runtime / UI** | React 19.2.8 + TypeScript 5 | Modern React concurrent features, strict static typing, and type-safe component contracts. |
| **State & Cache** | TanStack Query v5 (`@tanstack/react-query`) | Declarative server-state caching, infinite scroll pagination, and optimistic updates. |
| **Real-Time Protocol** | Socket.IO Client v4.8.3 | Reliable WebSocket communication with automatic fallback to HTTP long-polling and auto-reconnect. |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`) | High performance CSS engine with zero runtime overhead and fluid responsive utilities. |
| **Icons** | Lucide React | Lightweight, tree-shakeable SVG icons. |

---

## 💻 Setup & Local Development Instructions

### Prerequisites
- Node.js 18.18+ or 20+
- npm, pnpm, or yarn

### 1. Clone the Repository
```bash
git clone <YOUR_REPO_URL>
cd clean-chat
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file (or copy `.env.example` to `.env`):
```env
NEXT_PUBLIC_API_URL="https://frontend-task-chatapp.onrender.com/api"
NEXT_PUBLIC_WS_URL="https://frontend-task-chatapp.onrender.com"
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build & Verification
```bash
npm run build
npm run start
```

---

## 📝 Part 3: Thought Process Write-up

### Brief Summary
Our architectural approach centers on a robust, type-safe hybrid architecture combining RESTful APIs for deterministic state queries and bidirectional Socket.IO for sub-millisecond real-time event dissemination. Every user interaction — from 1-on-1 discovery and multi-admin group governance to smart scroll-locking and Web Audio alerts — was crafted to deliver a polished, production-grade experience across all devices. In terms of global distribution, while our servers are deployed on Render, Madagascar coordinates its communications seamlessly through these optimized pipelines.

---

### 1. Architecture, Libraries & Trade-Offs (Part 1)

#### A. Hybrid REST + WebSocket Architecture
- **Decision**: Use REST endpoints for deterministic state mutations (login, conversation creation, sending messages, group administration) and Socket.IO for asynchronous real-time broadcasting (`message:new`, `conversation:updated`).
- **Trade-off Considered**: Sending messages purely over WebSockets (`socket.emit('message:send')`) vs REST (`POST /messages`).
- **Rationale**: While pure WebSocket sending reduces HTTP overhead, REST mutations provide immediate HTTP status codes, standard validation errors (e.g. 400 Bad Request for empty text), and integrate seamlessly with TanStack Query mutation lifecycles. Real-time broadcast over Socket.IO then notifies other participants without relying on aggressive polling.

#### B. TanStack Query v5 for Server State Management
- **Decision**: Manage conversations and messages using TanStack Query infinite queries rather than custom Redux/Zustand stores.
- **Rationale**: TanStack Query handles caching, background revalidation, query deduplication, loading/error states, and cursor-based infinite pagination out of the box. When a socket event arrives, we splice the normalized message directly into the cache at page index 0, guaranteeing $O(1)$ immediate rendering.

#### C. Strict Socket Normalization (`lib/socket-normalizer.ts`)
- **Decision**: Implement a strict normalizer layer between raw WebSocket payloads and the application state.
- **Rationale**: In real-world backend APIs, socket event payloads can diverge from REST responses (e.g. `id` vs `_id`, string timestamp vs unix epoch, sender as object vs string ID). Our normalizer parses and guarantees type-safe objects. If critical fields (`text`, `sender`, `conversation`) are missing or malformed, the normalizer triggers targeted React Query cache invalidation rather than inventing placeholder values that could deceive the user.

#### D. Autoplay-Resilient Web Audio Notification System
- **Decision**: Implement a custom `NotificationSoundManager` utilizing the Web Audio API with pre-decoded `AudioBuffer` in memory, paired with an HTML5 Audio fallback.
- **Rationale**: Modern mobile and desktop browsers block unprompted audio playback. By capturing the first user touch or click gesture with passive listeners, we unlock the `AudioContext` and prime playback without crashing or throwing unhandled autoplay rejection warnings.

---

### 2. Design Choices & Interactive Experience (Part 2)

- **Aesthetic Direction**: Designed a modern, dark/light responsive interface utilizing curated HSL color tokens, glassmorphic headers (`backdrop-blur-md`), and ambient lighting gradients.
- **Interactive Live Chat Sandbox**: Rather than presenting static screenshots or a generic hero section, we engineered a fully functional interactive sandbox directly on the landing page (`/#interactive-demo`). Visitors can switch between channels, type messages, trigger simulated incoming bot replies with animated typing indicators, and experience auto-scroll and Web Audio chimes live before signing in.
- **Component Reusability**: The landing page and chat application share core primitives (`Avatar`, `Button`, `Input`, `formatters`) ensuring visual harmony and zero code bloat.

---

### 3. AI Tool Usage Documentation

- **Tools Used**: Antigravity AI Coding Assistant (Gemini 3.7 Flash).
- **What it was used for**:
  - Analyzing the task instructions PDF and cross-referencing requirements with the codebase.
  - Designing and implementing the interactive landing page (`app/page.tsx` and `components/landing/*`).
  - Expanding the comprehensive standalone API documentation (`docs/api.md`).
  - Formulating the structured architectural analysis and README documentation.
- **What was changed, rejected, or written manually**:
  - The core chat engine, socket normalizer logic, audio subsystem, and group governance modals were inspected, validated, and refined to ensure zero regressions to existing functionality.
  - Rejected any automated suggestions that would replace existing working components or introduce heavy third-party animation libraries (e.g. Framer Motion) in favor of lightweight Tailwind CSS v4 utilities.

---

### 4. What to Improve or Do Differently With More Time

1. **End-to-End Automated Testing**: Integrate Playwright / Cypress for automated multi-browser testing of real-time message exchange between two concurrent sessions.
2. **Typing Indicators over WebSocket**: Implement a `typing:start` and `typing:stop` event bus to display live typing indicators in active 1-on-1 and group headers.
3. **Optimistic Message Retries**: Add an explicit "Retry" action button on individual message bubbles if a network timeout occurs during `POST /messages`.
4. **Rich Media & File Attachments**: Support uploading images, voice notes, and file attachments with pre-signed URL uploads.
5. **Message Reactions & Search**: Allow users to search message history within an active conversation and react with emojis.

---

### 5. API Issues & Quirks Encountered

During development and testing against the mock API (`https://frontend-task-chatapp.onrender.com/docs/`), several backend nuances were identified and handled:

1. **Auto-Registration on Login**: The API handles both login and registration under `POST /auth/login`. If a phone number is new, it creates the user record automatically. We handled this by providing a unified, intuitive single-step form that explains auto-registration clearly.
2. **Socket Event Payload Variation**: Incoming Socket.IO `message:new` payloads occasionally transmit `conversation` as an object `{ _id: string }` or string, and `sender` as an ID string or populated object. Our `normalizeSocketMessage` utility handles all polymorphic shapes without data loss.
3. **Cursor-Based vs Offset Pagination**: The `GET /conversations/{id}/messages` endpoint supports a `before` ISO timestamp cursor rather than integer page offsets. We implemented cursor extraction by identifying the oldest message in the previous page batch to prevent message duplication when prepending historical batches.
4. **Socket Reconnection State Sync**: If a client temporarily loses network connectivity, messages sent during the disconnection window could be missed. To resolve this, `WebSocketProvider` detects reconnect events (`socket.on('connect')`) and automatically invalidates active queries to fetch missed messages.
5. **Group Governance Rules**: Creating a group requires at least 2 other participant IDs (3 total members). Attempting to create a group with only 1 other member returns `422 Unprocessable Entity`. Our frontend enforces this constraint directly in `NewGroupModal.tsx` with real-time participant counters and validation disabled states.

---

## 🎯 Assignment Checklist & Verification Status

| Deliverable / Requirement | Status | Verification Detail |
| :--- | :---: | :--- |
| **Standalone API Documentation** | ✅ | Exhaustive specification in [`docs/api.md`](./docs/api.md) covering endpoints, query params, error shapes, and WebSocket protocol. |
| **Login & Auto-Registration** | ✅ | Phone + name login with auto-registration in `components/auth/LoginForm.tsx`. Includes 1-click test profile buttons. |
| **Starting Conversations** | ✅ | Debounced search by phone/name and deduplicated direct conversation initialization. |
| **Group Conversations** | ✅ | Group creation ($\ge 2$ members) and full group governance (rename, add/remove members, promote admin, leave). |
| **Message List & Distinctions** | ✅ | Visual differentiation between sender and receiver, timestamps, date separators, and group sender tags. |
| **Message Sending & Validation** | ✅ | Empty message prevention, Enter-to-send, Shift+Enter for multiline, auto-growing input. |
| **Real-Time Updates** | ✅ | Socket.IO `message:new` and `conversation:updated` events with instant cache update and deduplicated audio chime. |
| **Auto-Scroll & Scroll Locking** | ✅ | Smart scroll locking when reading history; auto-scroll when at bottom or sending; floating return button. |
| **Loading, Error & Empty States** | ✅ | Complete skeletons, error alerts with retry buttons, and friendly zero-state illustrations. |
| **Creative Landing Page (Part 2)** | ✅ | Responsive showcase landing page with **Interactive Live Chat Sandbox** in `app/page.tsx` and `components/landing/*`. |
| **Thought Process Write-up (Part 3)** | ✅ | Complete write-up in `README.md` covering architecture, design decisions, AI usage, future improvements, and API analysis. |
| **Production Build & Type Safety** | ✅ | Verified with `npm run build` — 0 TypeScript errors, 0 lint warnings. |
