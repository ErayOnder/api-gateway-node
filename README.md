# API Gateway Node - Socket.IO Implementation

## Overview

This is a TypeScript-based API Gateway service that replicates the functionality of the Go `api-gateway` service using Socket.IO v4.x instead of native WebSocket. It enables protocol comparison and testing between WebSocket and Socket.IO implementations.

## Architecture

### Service Structure

```
api-gateway-node/
├── src/
│   ├── config/
│   │   └── config.ts              # Environment configuration
│   ├── handlers/
│   │   ├── websocket.handler.ts   # Socket.IO connection handler
│   │   └── conversation.handler.ts # HTTP conversation endpoints
│   ├── services/
│   │   └── chatcore-client.ts     # HTTP client for chat-core service
│   ├── middleware/
│   │   ├── cors.ts                # CORS middleware
│   │   └── logging.ts             # Request logging middleware
│   ├── models/
│   │   └── message.ts             # TypeScript interfaces matching Go models
│   └── app.ts                     # Express + Socket.IO server setup
├── package.json
├── tsconfig.json
├── Dockerfile
└── README.md
```

## Features

- **Socket.IO v4.x** for real-time communication
- **Event-based messaging** using Socket.IO events
- **HTTP API proxy** to chat-core service (identical to Go gateway)
- **CORS and logging middleware** matching Go implementation
- **Graceful shutdown** handling
- **TypeScript** for type safety

## Socket.IO Protocol

### Connection

Clients connect to: `http://localhost:8080` (Socket.IO handles the `/socket.io` path automatically)

### Events

#### Client → Server

**Event: `MESSAGE`**
```typescript
{
  conversationId: string;
  userMessage: string;
}
```

#### Server → Client

**Event: `MESSAGE`** (Response)
```typescript
{
  botMessage: {
    id: string;
    conversationId: string;
    role: string;
    content: string;
    responseTimeMs?: number;
    createdAt: string;
  };
  conversationTitle?: string;
}
```

**Event: `ERROR`** (Error response)
```typescript
{
  error: string;
}
```

### Example Client Usage

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:8080');

socket.on('connect', () => {
  console.log('Connected');
});

// Send a message
socket.emit('MESSAGE', {
  conversationId: '123',
  userMessage: 'Hello!'
});

// Receive response
socket.on('MESSAGE', (data) => {
  console.log('Bot response:', data.botMessage.content);
});

// Handle errors
socket.on('ERROR', (error) => {
  console.error('Error:', error.error);
});
```

## HTTP API Endpoints

All HTTP endpoints are identical to the Go gateway:

- `GET /api/conversations` - List all conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/:id` - Get conversation with messages
- `DELETE /api/conversations/:id` - Delete conversation
- `GET /health` - Health check

## Environment Variables

- `SERVER_PORT`: Server port (default: 8080)
- `CHAT_CORE_URL`: Chat-core service URL (default: http://chat-core:3001)
- `NODE_ENV`: Environment (development/production)

## Development

### Prerequisites

- Node.js 20+
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode
npm run dev

# Run production build
npm start
```

## Docker

### Build

```bash
docker build -t api-gateway-node .
```

### Run

```bash
docker run -p 8080:8080 \
  -e CHAT_CORE_URL=http://chat-core:3001 \
  -e SERVER_PORT=8080 \
  api-gateway-node
```

## Comparison with Go Gateway

### Similarities

- Same HTTP API endpoints
- Same message processing logic
- Same error handling patterns
- Same CORS and logging middleware
- Same integration with chat-core service

### Differences

| Aspect | Go Gateway | Node.js Gateway |
|--------|-----------|----------------|
| Protocol | Native WebSocket | Socket.IO v4.x |
| Message Format | JSON over WebSocket | Socket.IO events |
| Connection | `ws://localhost:8080/ws` | `http://localhost:8080` |
| Reconnection | Manual implementation | Built-in automatic |
| Language | Go | TypeScript/Node.js |

## Usage with Docker Compose

The gateway can be selected via the `GATEWAY_TYPE` environment variable:

```bash
# Use Go gateway (default)
GATEWAY_TYPE=go docker-compose --profile go up

# Use Node.js gateway
GATEWAY_TYPE=node docker-compose --profile node up
```

The frontend automatically detects the gateway type and connects accordingly.

## Testing

### Manual Testing

1. Start the service
2. Connect using Socket.IO client
3. Send messages via `MESSAGE` event
4. Verify responses are received correctly

### Protocol Comparison

Both gateways can be tested independently to compare:
- Connection resilience
- Message delivery reliability
- Error handling
- Performance characteristics

## Future Enhancements

- Redis adapter for horizontal scaling (like mb-channels)
- Session management
- Multi-channel support
- Advanced Socket.IO features (rooms, namespaces)

## License

ISC
