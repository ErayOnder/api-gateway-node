import { Request, Response } from 'express';
import { ChatCoreClient } from '../services/chatcore-client';

export class ConversationHandler {
  private chatCoreClient: ChatCoreClient;

  constructor(chatCoreClient: ChatCoreClient) {
    this.chatCoreClient = chatCoreClient;
  }

  async createConversation(req: Request, res: Response): Promise<void> {
    try {
      const conversation = await this.chatCoreClient.createConversation();
      res.status(201).json(conversation);
    } catch (error: any) {
      console.error('Error creating conversation:', error);
      res.status(500).json({ error: 'Failed to create conversation' });
    }
  }

  async listConversations(req: Request, res: Response): Promise<void> {
    try {
      const conversations = await this.chatCoreClient.getConversations();
      res.status(200).json(conversations);
    } catch (error: any) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ error: 'Failed to fetch conversations' });
    }
  }

  async getConversation(req: Request, res: Response): Promise<void> {
    try {
      const conversationID = req.params.id;
      const conversation = await this.chatCoreClient.getConversation(
        conversationID
      );
      res.status(200).json(conversation);
    } catch (error: any) {
      console.error('Error fetching conversation:', error);
      if (error.message === 'Conversation not found') {
        res.status(404).json({ error: 'Conversation not found' });
      } else {
        res.status(500).json({ error: 'Failed to fetch conversation' });
      }
    }
  }

  async deleteConversation(req: Request, res: Response): Promise<void> {
    try {
      const conversationID = req.params.id;
      await this.chatCoreClient.deleteConversation(conversationID);
      res.status(204).send();
    } catch (error: any) {
      console.error('Error deleting conversation:', error);
      res.status(500).json({ error: 'Failed to delete conversation' });
    }
  }
}


