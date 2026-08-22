# Chat API Specification

Base URL: `https://frontend-task-chatapp.onrender.com/api`  
WebSocket URL: `https://frontend-task-chatapp.onrender.com`

---

## 1. Authentication

### `POST /auth/login`
- **Description**: Single-step login and automatic registration.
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
    "token": "JWT_STRING",
    "user": {
      "_id": "USER_ID",
      "phone": "+15551234567",
      "name": "Ada Lovelace"
    }
  }
  ```

### `GET /auth/me`
- **Description**: Retrieve current user profile.
- **Headers**: `Authorization: Bearer <token>`
- **Response** (`200 OK`):
  ```json
  {
    "_id": "USER_ID",
    "phone": "+15551234567",
    "name": "Ada Lovelace"
  }
  ```

---

## 2. Users

### `GET /users/search?q={searchTerm}`
- **Description**: Search for users by name or phone.
- **Query Parameters**: `q` (string, required)
- **Headers**: `Authorization: Bearer <token>`
- **Response** (`200 OK`):
  ```json
  [
    {
      "_id": "USER_ID",
      "phone": "+15559876543",
      "name": "Bob Smith"
    }
  ]
  ```

---

## 3. Direct Conversations

### `GET /conversations`
- **Description**: List all conversations for the authenticated user (direct and group).
- **Headers**: `Authorization: Bearer <token>`
- **Response** (`200 OK`):
  ```json
  [
    {
      "_id": "CONVERSATION_ID",
      "type": "direct",
      "participant": {
        "_id": "USER_ID",
        "phone": "+15559876543",
        "name": "Bob Smith"
      },
      "lastMessage": {
        "_id": "MSG_ID",
        "text": "Hello!",
        "sender": "USER_ID",
        "createdAt": "2026-08-22T06:00:00.000Z"
      },
      "updatedAt": "2026-08-22T06:00:00.000Z"
    }
  ]
  ```

### `POST /conversations`
- **Description**: Start or retrieve an existing direct conversation.
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "userId": "TARGET_USER_ID"
  }
  ```
- **Response** (`200 OK` / `201 Created`): Direct Conversation object.

---

## 4. Group Conversations

### `POST /conversations/group`
- **Description**: Create a group conversation. Creator is automatically added as participant and admin. Requires at least 2 other participant IDs (3 members total).
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "name": "Project Alpha",
    "participantIds": ["USER_ID_1", "USER_ID_2"]
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "_id": "GROUP_ID",
    "type": "group",
    "name": "Project Alpha",
    "createdBy": "CREATOR_USER_ID",
    "admins": ["CREATOR_USER_ID"],
    "participants": [
      { "_id": "USER_1", "name": "User 1", "phone": "+15550000001" },
      { "_id": "USER_2", "name": "User 2", "phone": "+15550000002" },
      { "_id": "USER_3", "name": "User 3", "phone": "+15550000003" }
    ],
    "createdAt": "2026-08-22T06:00:00.000Z",
    "updatedAt": "2026-08-22T06:00:00.000Z"
  }
  ```

### `POST /conversations/{id}/participants`
- **Description**: Add members to group (Admin only).
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "userIds": ["USER_ID_4"]
  }
  ```

### `POST /conversations/{id}/admins`
- **Description**: Promote a member to admin (Admin only).
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "userId": "USER_ID_2"
  }
  ```

### `PATCH /conversations/{id}`
- **Description**: Rename group (Admin only).
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "name": "Project Alpha V2"
  }
  ```

### `DELETE /conversations/{id}/participants/{userId}`
- **Description**: Remove member (Admin only) or leave group (if userId is current user).
- **Headers**: `Authorization: Bearer <token>`

---

## 5. Messages

### `GET /conversations/{id}/messages`
- **Description**: Retrieve paginated message history.
- **Headers**: `Authorization: Bearer <token>`
- **Query Parameters**:
  - `limit` (integer, optional, default: 30)
  - `before` (ISO string cursor, optional)
- **Response** (`200 OK`):
  ```json
  {
    "messages": [
      {
        "_id": "MSG_ID",
        "conversation": "CONVERSATION_ID",
        "sender": {
          "_id": "SENDER_ID",
          "name": "Sender Name",
          "phone": "+15550000001"
        },
        "text": "Hello world",
        "createdAt": "2026-08-22T06:00:00.000Z"
      }
    ],
    "hasMore": false
  }
  ```

### `POST /messages`
- **Description**: Send a message to a direct or group conversation.
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "conversationId": "CONVERSATION_ID",
    "text": "Hello world"
  }
  ```
- **Response** (`201 Created`): Message object.

---

## 6. Socket.IO Real-Time Protocol

- **Connection Origin**: Host root (`NEXT_PUBLIC_WS_URL`)
- **Handshake Authentication**:
  ```js
  io(WS_URL, {
    auth: { token: JWT_STRING }
  })
  ```
- **Events (Server $\to$ Client)**:
  - `message:new`: Broadcasts new incoming message payload.
  - `conversation:updated`: Broadcasts group/conversation modification event.
