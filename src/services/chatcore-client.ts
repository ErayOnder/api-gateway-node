import axios, { AxiosInstance } from 'axios';
import {
  Conversation,
  Message,
  IncomingMessageRequest,
} from '../models/message';

export class ChatCoreClient {
  private client: AxiosInstance;

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async createConversation(): Promise<Conversation> {
    try {
      const response = await this.client.post<Conversation>('/conversations');
      return response.data;
    } catch (error: any) {
      throw new Error(
        `Failed to call chat-core service: ${error.message || 'Unknown error'}`
      );
    }
  }

  async getConversations(): Promise<Conversation[]> {
    try {
      const response = await this.client.get<Conversation[]>('/conversations');
      return response.data;
    } catch (error: any) {
      throw new Error(
        `Failed to call chat-core service: ${error.message || 'Unknown error'}`
      );
    }
  }

  async getConversation(conversationID: string): Promise<Conversation> {
    try {
      const response = await this.client.get<Conversation>(
        `/conversations/${conversationID}`
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Conversation not found');
      }
      throw new Error(
        `Failed to call chat-core service: ${error.message || 'Unknown error'}`
      );
    }
  }

  async deleteConversation(conversationID: string): Promise<void> {
    try {
      await this.client.delete(`/conversations/${conversationID}`);
    } catch (error: any) {
      throw new Error(
        `Failed to call chat-core service: ${error.message || 'Unknown error'}`
      );
    }
  }

  async sendMessage(
    conversationID: string,
    content: string
  ): Promise<Message> {
    try {
      const requestBody: IncomingMessageRequest = { content };
      const response = await this.client.post<Message>(
        `/conversations/${conversationID}/messages/chat`,
        requestBody
      );
      return response.data;
    } catch (error: any) {
      throw new Error(
        `Failed to call chat-core service: ${error.message || 'Unknown error'}`
      );
    }
  }
}


