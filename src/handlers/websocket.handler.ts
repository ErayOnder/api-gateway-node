import { Socket } from 'socket.io';
import { ChatCoreClient } from '../services/chatcore-client';
import {
  IncomingUserMessage,
  OutgoingBotMessage,
} from '../models/message';

export class WebSocketHandler {
  private chatCoreClient: ChatCoreClient;

  constructor(chatCoreClient: ChatCoreClient) {
    this.chatCoreClient = chatCoreClient;
  }

  handleConnection(socket: Socket): void {
    console.log('Client connected to Socket.IO:', socket.id);

    // Handle incoming messages
    socket.on('MESSAGE', async (data: IncomingUserMessage) => {
      await this.handleMessage(socket, data);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('Client disconnected from Socket.IO:', socket.id);
    });

    // Handle errors
    socket.on('error', (error: Error) => {
      console.error('Socket.IO error:', error);
      this.sendError(socket, 'Connection error occurred');
    });
  }

  private async handleMessage(
    socket: Socket,
    incomingMessage: IncomingUserMessage
  ): Promise<void> {
    try {
      // Validate conversationId
      if (!incomingMessage.conversationId) {
        console.log('Missing conversationId in message');
        this.sendError(socket, 'conversationId is required');
        return;
      }

      // Validate content
      if (!incomingMessage.userMessage) {
        console.log('Missing content in message');
        this.sendError(socket, 'content is required');
        return;
      }

      console.log(
        `Received message: ${JSON.stringify(incomingMessage)}`
      );

      // Process message asynchronously
      await this.processMessage(socket, incomingMessage);
    } catch (error: any) {
      console.error('Error handling message:', error);
      this.sendError(socket, 'Failed to process your message');
    }
  }

  private async processMessage(
    socket: Socket,
    incomingMessage: IncomingUserMessage
  ): Promise<void> {
    try {
      // Call chat-core service to create message and get LLM response
      const botMessage = await this.chatCoreClient.sendMessage(
        incomingMessage.conversationId,
        incomingMessage.userMessage
      );

      // Fetch updated conversation to get the latest title (in case it was auto-generated)
      let conversation;
      try {
        conversation = await this.chatCoreClient.getConversation(
          incomingMessage.conversationId
        );
      } catch (error) {
        console.log(
          `Warning: Failed to fetch conversation title: ${error}`
        );
        // Continue without title - not critical
      }

      // Send response back to client
      const response: OutgoingBotMessage = {
        botMessage,
      };

      // Include updated title if we successfully fetched it
      if (conversation) {
        response.conversationTitle = conversation.title;
      }

      socket.emit('MESSAGE', response);
    } catch (error: any) {
      console.error('Error calling chat-core service:', error);
      this.sendError(socket, 'Failed to process your message');
    }
  }

  private sendError(socket: Socket, errorMsg: string): void {
    const errorResponse = {
      error: errorMsg,
    };
    socket.emit('ERROR', errorResponse);
  }
}

