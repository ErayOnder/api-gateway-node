export interface Conversation {
  id: string;
  title: string;
  modelName: string;
  createdAt: string;
  updatedAt: string;
  messages?: Message[];
}

export interface Message {
  id: string;
  conversationId: string;
  role: string;
  content: string;
  responseTimeMs?: number;
  createdAt: string;
}

export interface IncomingUserMessage {
  conversationId: string;
  userMessage: string;
}

export interface OutgoingBotMessage {
  botMessage: Message;
  conversationTitle?: string;
}

export interface IncomingMessageRequest {
  content: string;
}


