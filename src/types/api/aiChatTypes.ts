export interface AiChatQuota {
  limit: number;
  used: number;
  remaining: number;
}

export interface AiChatMessageUi {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: string;
  createdAt?: string;
}

export interface AiChatSession {
  id: string;
  _id?: string;
  title: string;
  messages: AiChatMessageUi[];
  createdAt?: string;
  updatedAt?: string;
  expiresAt?: string;
  lastMessage?: string;
  messageCount?: number;
}

export interface AiChatSessionsResponseData {
  sessions: AiChatSession[];
  quota: AiChatQuota;
}

export interface CreateAiChatSessionRequest {
  title: string;
}

export interface CreateAiChatSessionResponseData {
  session: AiChatSession;
  quota?: AiChatQuota;
}

export interface SendAiChatMessageRequest {
  message: string;
}

export interface SendAiChatMessageResponseData {
  sessionId: string;
  reply: string;
  userMessage?: AiChatMessageUi;
  assistantMessage?: AiChatMessageUi;
  session?: AiChatSession;
  quota?: AiChatQuota;
}

export interface DeleteAiChatSessionResponseData {
  deletedSessionId?: string;
  message?: string;
  quota?: AiChatQuota;
}
