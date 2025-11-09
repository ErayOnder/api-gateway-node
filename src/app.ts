import express, { Express, Request, Response } from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { loadConfig } from './config/config';
import { ChatCoreClient } from './services/chatcore-client';
import { WebSocketHandler } from './handlers/websocket.handler';
import { ConversationHandler } from './handlers/conversation.handler';
import { corsMiddleware } from './middleware/cors';
import { loggingMiddleware } from './middleware/logging';

const config = loadConfig();

// Create Express app
const app: Express = express();
const httpServer = createServer(app);

// Initialize Socket.IO server
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  path: '/socket.io',
});

// Initialize services
const chatCoreClient = new ChatCoreClient(config.chatCoreURL);
const wsHandler = new WebSocketHandler(chatCoreClient);
const conversationHandler = new ConversationHandler(chatCoreClient);

// Apply middleware
app.use(express.json());
app.use(corsMiddleware);
app.use(loggingMiddleware);

// Socket.IO connection handling
io.on('connection', (socket) => {
  wsHandler.handleConnection(socket);
});

// HTTP API endpoints for conversations
const apiRouter = express.Router();

apiRouter.get('/conversations', (req, res) =>
  conversationHandler.listConversations(req, res)
);
apiRouter.post('/conversations', (req, res) =>
  conversationHandler.createConversation(req, res)
);
apiRouter.get('/conversations/:id', (req, res) =>
  conversationHandler.getConversation(req, res)
);
apiRouter.delete('/conversations/:id', (req, res) =>
  conversationHandler.deleteConversation(req, res)
);

app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).send('OK');
});

// Graceful shutdown
const gracefulShutdown = () => {
  console.log('Received shutdown signal. Closing connections gracefully...');
  
  io.close(() => {
    console.log('Socket.IO server closed');
  });

  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const port = parseInt(config.serverPort, 10);
httpServer.listen(port, () => {
  console.log(`API Gateway (Node.js/Socket.IO) starting on port ${port}`);
  console.log(`Socket.IO endpoint: http://localhost:${port}/socket.io`);
  console.log(`HTTP API: http://localhost:${port}/api`);
  console.log(`Chat-Core Service URL: ${config.chatCoreURL}`);
});

