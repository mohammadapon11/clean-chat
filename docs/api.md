# Clean Chat API Specification & Protocol Documentation

> **Base REST API URL**: `https://frontend-task-chatapp.onrender.com/api`  
> **WebSocket URL**: `https://frontend-task-chatapp.onrender.com`  
> **Authentication**: Bearer Token (JWT via `Authorization: Bearer <token>`) & Socket.IO Handshake Auth (`auth: { token: "<jwt>" }`)

---

## Table of Contents
1. [Overview & Architectural Conventions](#1-overview--architectural-conventions)
2. [Authentication Endpoints](#2-authentication-endpoints)
3. [User Endpoints](#3-user-endpoints)
4. [Direct Conversation Endpoints](#4-direct-conversation-endpoints)
5. [Group Conversation & Governance Endpoints](#5-group-conversation--governance-endpoints)
6. [Message Endpoints & Pagination](#6-message-endpoints--pagination)
7. [Socket.IO Real-Time Event Protocol](#7-socketio-real-time-event-protocol)
8. [Error Handling & Status Codes](#8-error-handling--status-codes)
9. [Design Rationale & Proposed Improvements](#9-design-rationale--proposed-improvements)

---

## 1. Overview & Architectural Conventions

- **RESTful Resource Layout**: Resources are pluralized (`/users`, `/conversations`, `/messages`).
- **Unified Identity**: User identity is represented by phone number (`phone`) and display name (`name`).
- **Data Timestamps**: All server timestamps are ISO 8601 strings in UTC format (e.g., `2026-08-22T06:00:00.000Z`).
- **Real-Time Dual Pipeline**: Mutations occur over REST with optimistic confirmation; real-time distribution across clients occurs via Socket.IO events.

---

## 2. Authentication Endpoints

### 2.1 Login / Automatic Registration
- **Endpoint**: `POST /auth/login`
- **Description**: Authenticates an existing user or automatically provisions a new user if the phone number is unique.
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "phone": "+15551234567",
    "name": "Ada Lovelace"
  }
  ```
- **Response** (`200 OK` / `201 Created`):
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "phone": "+15551234567",
      "name": "Ada Lovelace"
    }
  }
  ```

### 2.2 Current User Profile
- **Endpoint**: `GET /auth/me`
- **Description**: Returns the profile of the currently authenticated user.
- **Headers**: `Authorization: Bearer <token>`
- **Response** (`200 OK`):
  ```json
  {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "phone": "+15551234567",
    "name": "Ada Lovelace"
  }
  ```

---

## 3. User Endpoints

### 3.1 Search Users
- **Endpoint**: `GET /users/search?q={searchTerm}`
- **Description**: Searches for registered users by matching name or phone number substrings.
- **Headers**: `Authorization: Bearer <token>`
- **Query Parameters**:
  - `q` (string, required): Search term (min 1 character).
- **Response** (`200 OK`):
  ```json
  [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
      "phone": "+15559876543",
      "name": "Alan Turing"
    }
  ]
  ```

---

## 4. Direct Conversation Endpoints

### 4.1 List All Conversations
- **Endpoint**: `GET /conversations`
- **Description**: Returns all conversations (1-on-1 and Group) for the authenticated user, sorted by `updatedAt` descending.
- **Headers**: `Authorization: Bearer <token>`
- **Response** (`200 OK`):
  ```json
  [
    {
      "_id": "64f1c8a9d0e1f2a3b4c5d6e7",
      "type": "direct",
      "participant": {
        "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
        "phone": "+15559876543",
        "name": "Alan Turing"
      },
      "lastMessage": {
        "_id": "64f1d4e5f6a7b8c9d0e1f2a3",
        "text": "Hello, is the socket normalizer ready?",
        "sender": "64f1a2b3c4d5e6f7a8b9c0d2",
        "createdAt": "2026-08-22T06:05:00.000Z"
      },
      "updatedAt": "2026-08-22T06:05:00.000Z"
    }
  ]
  ```

### 4.2 Start or Retrieve Direct Conversation
- **Endpoint**: `POST /conversations`
- **Description**: Initiates a 1-on-1 direct conversation with the specified user. If a conversation already exists between the two users, returns the existing record.
- **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "userId": "64f1a2b3c4d5e6f7a8b9c0d2"
  }
  ```
- **Response** (`200 OK` / `201 Created`): Direct Conversation Object.

---

## 5. Group Conversation & Governance Endpoints

### 5.1 Create Group Conversation
- **Endpoint**: `POST /conversations/group`
- **Description**: Creates a new group conversation. The creator is automatically added as participant and initial administrator. Requires at least 2 other participant IDs (3 members total minimum).
- **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Frontend Architecture Core",
    "participantIds": [
      "64f1a2b3c4d5e6f7a8b9c0d2",
      "64f1a2b3c4d5e6f7a8b9c0d3"
    ]
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "_id": "64f2a3b4c5d6e7f8a9b0c1d2",
    "type": "group",
    "name": "Frontend Architecture Core",
    "createdBy": "64f1a2b3c4d5e6f7a8b9c0d1",
    "admins": ["64f1a2b3c4d5e6f7a8b9c0d1"],
    "participants": [
      { "_id": "64f1a2b3c4d5e6f7a8b9c0d1", "name": "Ada Lovelace", "phone": "+15551234567" },
      { "_id": "64f1a2b3c4d5e6f7a8b9c0d2", "name": "Alan Turing", "phone": "+15559876543" },
      { "_id": "64f1a2b3c4d5e6f7a8b9c0d3", "name": "Grace Hopper", "phone": "+15554567890" }
    ],
    "createdAt": "2026-08-22T06:00:00.000Z",
    "updatedAt": "2026-08-22T06:00:00.000Z"
  }
  ```

### 5.2 Add Members to Group
- **Endpoint**: `POST /conversations/{id}/participants`
- **Description**: Adds one or more members to an existing group. (Administrator permissions required).
- **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "userIds": ["64f1a2b3c4d5e6f7a8b9c0d4"]
  }
  ```
- **Response** (`200 OK`): Updated Group Conversation Object.

### 5.3 Promote Member to Admin
- **Endpoint**: `POST /conversations/{id}/admins`
- **Description**: Promotes an existing group participant to Administrator. (Administrator permissions required).
- **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "userId": "64f1a2b3c4d5e6f7a8b9c0d2"
  }
  ```
- **Response** (`200 OK`): Updated Group Conversation Object.

### 5.4 Rename Group
- **Endpoint**: `PATCH /conversations/{id}`
- **Description**: Modifies the display name of a group. (Administrator permissions required).
- **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Frontend Architecture Core V2"
  }
  ```
- **Response** (`200 OK`): Updated Group Conversation Object.

### 5.5 Remove Member or Leave Group
- **Endpoint**: `DELETE /conversations/{id}/participants/{userId}`
- **Description**:
  - If `userId` matches the authenticated user: Leaves the group.
  - If `userId` is another member: Removes the member from the group (Administrator permissions required).
- **Headers**: `Authorization: Bearer <token>`
- **Response** (`200 OK` / `204 No Content`).

---

## 6. Message Endpoints & Pagination

### 6.1 Get Message History
- **Endpoint**: `GET /conversations/{id}/messages`
- **Description**: Retrieves chronologically reverse-paginated messages for a conversation.
- **Headers**: `Authorization: Bearer <token>`
- **Query Parameters**:
  - `limit` (integer, optional, default: `30`): Number of messages to retrieve per batch.
  - `before` (ISO 8601 timestamp string, optional): Cursor for loading older messages earlier than this timestamp.
- **Response** (`200 OK`):
  ```json
  {
    "messages": [
      {
        "_id": "64f1d4e5f6a7b8c9d0e1f2a3",
        "conversation": "64f1c8a9d0e1f2a3b4c5d6e7",
        "sender": {
          "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
          "name": "Alan Turing",
          "phone": "+15559876543"
        },
        "text": "Hello, is the socket normalizer ready?",
        "createdAt": "2026-08-22T06:05:00.000Z"
      }
    ],
    "hasMore": false
  }
  ```

### 6.2 Send Message
- **Endpoint**: `POST /messages`
- **Description**: Sends a new text message to a conversation. Empty strings or whitespace-only messages are rejected with `400 Bad Request`.
- **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "conversationId": "64f1c8a9d0e1f2a3b4c5d6e7",
    "text": "Yes, it handles all edge cases cleanly!"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "_id": "64f1d4e5f6a7b8c9d0e1f2a4",
    "conversation": "64f1c8a9d0e1f2a3b4c5d6e7",
    "sender": "64f1a2b3c4d5e6f7a8b9c0d1",
    "text": "Yes, it handles all edge cases cleanly!",
    "createdAt": "2026-08-22T06:05:30.000Z"
  }
  ```

---

## 7. Socket.IO Real-Time Event Protocol

### 7.1 Connection & Handshake Authentication
- **Host**: `https://frontend-task-chatapp.onrender.com` (Root origin, not `/api`)
- **Transport**: `websocket`, fallback to `polling`
- **Client Handshake**:
  ```typescript
  import { io } from 'socket.io-client';

  const socket = io('https://frontend-task-chatapp.onrender.com', {
    auth: { token: '<JWT_TOKEN>' },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
  ```

### 7.2 Server $\to$ Client Events

#### `message:new`
- **Trigger**: Emitted whenever any participant posts a message to a conversation the current user belongs to.
- **Payload Shape**:
  ```json
  {
    "_id": "64f1d4e5f6a7b8c9d0e1f2a4",
    "conversation": "64f1c8a9d0e1f2a3b4c5d6e7",
    "sender": "64f1a2b3c4d5e6f7a8b9c0d1",
    "text": "Real-time message payload",
    "createdAt": "2026-08-22T06:05:30.000Z"
  }
  ```

#### `conversation:updated`
- **Trigger**: Emitted when group metadata changes (e.g. member added/removed, group renamed, admin promoted).
- **Payload Shape**: Group Conversation Object or event metadata.

---

## 8. Error Handling & Status Codes

Standard API error responses adhere to the following schema:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Phone number is required",
    "details": [
      {
        "path": "phone",
        "message": "Phone number must be in international or valid numerical format"
      }
    ]
  }
}
```

| HTTP Status | Meaning | Typical Scenario |
| :--- | :--- | :--- |
| **`200 OK`** | Success | Entity retrieved or updated |
| **`201 Created`** | Created | New user, conversation, or message created |
| **`204 No Content`** | Deleted | Member removed or user left group |
| **`400 Bad Request`** | Validation Failure | Empty message text, missing parameters |
| **`401 Unauthorized`** | Missing or Invalid Token | Token expired or invalid signature |
| **`403 Forbidden`** | Permission Denied | Non-admin attempting to rename group or remove member |
| **`404 Not Found`** | Resource Not Found | Conversation or message ID does not exist |
| **`422 Unprocessable`** | Semantic Error | Creating a group with fewer than 2 other members |
| **`500 Internal Error`** | Server Fault | Unexpected backend failure |

---

## 9. Design Rationale & Proposed Improvements

1. **Strict Socket Normalizer (`lib/socket-normalizer.ts`)**:
   - Rather than assuming the socket event always matches the REST GET schema, the client validates all fields. If critical fields (`text`, `sender`, `conversation`) are missing or malformed, it triggers targeted React Query cache invalidation instead of creating ghost messages with fabricated data.
2. **Cursor-Based Message Pagination**:
   - The `before` query parameter avoids offset-drift bugs that occur in real-time chat when new incoming messages shift integer offsets.
3. **Idempotency & Message Deduplication**:
   - Incoming socket events and outgoing REST confirmations are deduplicated in TanStack Query using unique `_id` checks across all cached pages.
