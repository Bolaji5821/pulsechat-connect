# PulseChat - Kairos Nexus Challenge

A real-time 1-to-1 chat application built with React, Node.js, Socket.io, and SQLite.

## Features

- **Real-time Messaging**: Instant message delivery using Socket.io.
- **Message Delivery States**: Track messages through `sending`, `sent`, `delivered`, and `read`.
- **Unique Usernames**: Prevents username reuse.
- **Conversation Model**: True 1-to-1 conversations with history.
- **Optimistic UI**: Instant feedback when sending messages.
- **XSS Protection**: Secure rendering of user-generated content.
- **Modern UI**: Built with React 18, TypeScript, Tailwind CSS, and shadcn/ui.
- **Dockerized**: Easy setup with Docker Compose.

## Tech Stack

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Framer Motion, TanStack Query.
- **Backend**: Node.js, Express, Socket.io.
- **Database**: SQLite (better-sqlite3) with indexing for performance.
- **Infrastructure**: Docker, Docker Compose.

## Setup Instructions

### Prerequisites

- Docker and Docker Compose
- Node.js (v18 or later) for local development

### Quick Start with Docker

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd pulsechat-connect
   ```

2. **Start the entire stack**:
   ```bash
   docker-compose up --build
   ```

3. **Access the application**:
   - Frontend: `http://localhost:8080`
   - Backend API: `http://localhost:3001`

### Local Development

1. **Backend Setup**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Key Architecture Decisions

- **Custom Hooks**: Logic is encapsulated in `useSocket`, `useMessages`, and `useChat` for clean components.
- **Optimistic Updates**: UI updates immediately on message send, then syncs with server confirmation.
- **Database Indexing**: Indexes on `created_at`, `sender`, and `conversation_id` ensure fast message retrieval.
- **Socket Lifecycle**: Handles `connect`, `disconnect`, `reconnect`, and `reconnect_attempt` gracefully.

## Environment Variables

### Backend (`backend/.env`)
```text
PORT=3001
```

### Frontend (`frontend/.env`)
```text
VITE_API_URL=http://localhost:3001
```

## GitHub Actions Proof

![GitHub Actions Passing](./git_action.jpg)
