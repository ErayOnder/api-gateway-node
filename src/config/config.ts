import * as dotenv from 'dotenv';

dotenv.config();

export interface Config {
  serverPort: string;
  chatCoreURL: string;
  nodeEnv: string;
}

export function loadConfig(): Config {
  return {
    serverPort: process.env.SERVER_PORT || '8080',
    chatCoreURL: process.env.CHAT_CORE_URL || 'http://chat-core:3001',
    nodeEnv: process.env.NODE_ENV || 'development',
  };
}
