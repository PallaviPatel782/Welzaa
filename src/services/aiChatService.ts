import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  AiChatMessageUi,
  AiChatQuota,
  AiChatSession,
  AiChatSessionsResponseData,
  CreateAiChatSessionRequest,
  CreateAiChatSessionResponseData,
  DeleteAiChatSessionResponseData,
  SendAiChatMessageRequest,
  SendAiChatMessageResponseData,
} from '../types/api/aiChatTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const BASE_URL = '/api/v1/customer/ai-chat/sessions';

export const formatChatTime = (isoOrDate?: string): string => {
  const date = isoOrDate ? new Date(isoOrDate) : new Date();
  const validDate = Number.isNaN(date.getTime()) ? new Date() : date;
  let hours = validDate.getHours();
  const minutes = validDate.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const minutesStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${hours}:${minutesStr} ${ampm}`;
};

const normalizeMessage = (raw: any, index: number): AiChatMessageUi | null => {
  if (!raw) return null;
  if (typeof raw === 'string') {
    return {
      id: `msg_${index}_${Date.now()}`,
      text: raw,
      sender: 'ai',
      timestamp: formatChatTime(),
    };
  }
  const textValue =
    raw.message ?? raw.content ?? raw.text ?? raw.reply ?? raw.response ?? '';
  if (typeof textValue !== 'string' || !textValue.trim()) {
    return null;
  }
  const roleStr = String(raw.sender || raw.role || raw.from || '').toLowerCase();
  const isUser = roleStr === 'user' || roleStr === 'customer';
  const createdAt = raw.createdAt || raw.sentAt || raw.timestamp;

  return {
    id: String(
      raw.id ||
      raw._id ||
      raw.messageId ||
      `msg_${index}_${isUser ? 'u' : 'a'}_${createdAt || Date.now()}`,
    ),
    text: textValue.trim(),
    sender: isUser ? 'user' : 'ai',
    timestamp: formatChatTime(createdAt),
    createdAt,
  };
};

const normalizeSession = (raw: any, index = 0): AiChatSession => {
  const rawMessages = Array.isArray(raw?.messages)
    ? raw.messages
    : Array.isArray(raw?.history)
      ? raw.history
      : [];
  const messages = rawMessages
    .map((m: any, idx: number) => normalizeMessage(m, idx))
    .filter((m: AiChatMessageUi | null): m is AiChatMessageUi => Boolean(m));

  const id = String(raw?._id || raw?.id || raw?.sessionId || `session_${index}`);
  const lastMsgObj = messages[messages.length - 1];

  return {
    ...raw,
    id,
    _id: raw?._id || id,
    title: String(raw?.title || raw?.topic || 'New Conversation'),
    messages,
    createdAt: raw?.createdAt,
    updatedAt: raw?.updatedAt,
    expiresAt: raw?.expiresAt,
    lastMessage:
      typeof raw?.lastMessage === 'string'
        ? raw.lastMessage
        : lastMsgObj?.text || '',
    messageCount:
      typeof raw?.messageCount === 'number' ? raw.messageCount : messages.length,
  };
};

const normalizeQuota = (rawQuota: any, fallbackSessionCount = 0): AiChatQuota => {
  const limit = Number(rawQuota?.limit ?? 3);
  const used = Number(rawQuota?.used ?? fallbackSessionCount);
  const remaining =
    rawQuota?.remaining !== undefined
      ? Math.max(0, Number(rawQuota.remaining))
      : Math.max(0, limit - used);
  return {
    limit: Number.isFinite(limit) ? limit : 3,
    used: Number.isFinite(used) ? used : fallbackSessionCount,
    remaining: Number.isFinite(remaining) ? remaining : 0,
  };
};

const extractReplyText = (top: any, rawData: any, session?: AiChatSession): string => {
  const directCandidates = [
    rawData?.reply,
    rawData?.aiReply,
    rawData?.response,
    rawData?.answer,
    rawData?.assistantMessage?.text,
    rawData?.assistantMessage?.content,
    rawData?.assistantMessage?.message,
    rawData?.modelMessage?.text,
    rawData?.modelMessage?.content,
    rawData?.aiMessage?.text,
    rawData?.aiMessage?.content,
    rawData?.aiMessage?.message,
    rawData?.botMessage?.text,
    rawData?.botMessage?.content,
    typeof rawData?.assistantMessage === 'string' ? rawData.assistantMessage : undefined,
    typeof rawData?.aiMessage === 'string' ? rawData.aiMessage : undefined,
    top?.reply,
    top?.aiReply,
    top?.response,
    top?.assistantMessage?.text,
    top?.assistantMessage?.content,
    top?.assistantMessage?.message,
    top?.modelMessage?.text,
    rawData?.message?.text,
    rawData?.message?.content,
    top?.message?.text,
    top?.message?.content,
  ];

  for (const candidate of directCandidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  if (
    typeof rawData?.message === 'string' &&
    rawData.message.trim() &&
    rawData.message.trim().toLowerCase() !== 'ok' &&
    rawData.message.trim().toLowerCase() !== 'success'
  ) {
    return rawData.message.trim();
  }

  if (session && session.messages.length > 0) {
    const lastAi = [...session.messages].reverse().find((m) => m.sender === 'ai');
    if (lastAi?.text) return lastAi.text;
  }

  return '';
};

export const aiChatService = {
  getSessions: async (): Promise<ApiResponse<AiChatSessionsResponseData>> => {
    const res = await apiClient.get<ApiResponse<any>>(BASE_URL);
    throwApiErrorIfFailed(res.data);

    const top = (res.data || {}) as any;
    const rawData = top?.data && !Array.isArray(top.data) ? top.data : top;
    const rawSessions = Array.isArray(top?.sessions)
      ? top.sessions
      : Array.isArray(rawData?.sessions)
        ? rawData.sessions
        : Array.isArray(top?.data)
          ? top.data
          : [];

    const sessions = rawSessions.map((s: any, idx: number) => normalizeSession(s, idx));
    const quota = normalizeQuota(top?.quota ?? rawData?.quota, sessions.length);

    return {
      ...res.data,
      data: {
        sessions,
        quota,
      },
    };
  },

  createSession: async (
    payload: CreateAiChatSessionRequest,
  ): Promise<ApiResponse<CreateAiChatSessionResponseData>> => {
    const res = await apiClient.post<ApiResponse<any>>(BASE_URL, payload);
    throwApiErrorIfFailed(res.data);

    const top = (res.data || {}) as any;
    const rawData = top?.data ?? top;
    const rawSession = top?.session || rawData?.session || rawData;
    const session = normalizeSession(rawSession, 0);
    const rawQuota = top?.quota ?? rawData?.quota;

    return {
      ...res.data,
      data: {
        session,
        quota: rawQuota ? normalizeQuota(rawQuota) : undefined,
      },
    };
  },

  sendMessage: async (
    sessionId: string,
    payload: SendAiChatMessageRequest,
  ): Promise<ApiResponse<SendAiChatMessageResponseData>> => {
    const res = await apiClient.post<ApiResponse<any>>(
      `${BASE_URL}/${sessionId}/message`,
      payload,
    );
    throwApiErrorIfFailed(res.data);

    const top = (res.data || {}) as any;
    const rawData = top?.data ?? top;
    const rawMessagesArray = Array.isArray(rawData?.messages)
      ? rawData.messages
      : Array.isArray(top?.messages)
        ? top.messages
        : null;
    const rawSession =
      top?.session ||
      rawData?.session ||
      (rawMessagesArray
        ? {
          _id: rawData?.sessionId || top?.sessionId || sessionId,
          messages: rawMessagesArray,
          expiresAt: rawData?.expiresAt || top?.expiresAt,
        }
        : null);
    const session = rawSession ? normalizeSession(rawSession, 0) : undefined;

    const reply = extractReplyText(top, rawData, session);
    const assistantMsgObj =
      normalizeMessage(
        rawData?.assistantMessage ||
        rawData?.aiMessage ||
        top?.assistantMessage ||
        (reply
          ? {
            id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            role: 'model',
            content: reply,
          }
          : null),
        1,
      ) || undefined;

    const userMsgObj =
      normalizeMessage(rawData?.userMessage || top?.userMessage, 0) || undefined;
    const rawQuota = top?.quota ?? rawData?.quota;

    return {
      ...res.data,
      data: {
        sessionId: String(rawData?.sessionId || session?.id || sessionId),
        reply: reply || assistantMsgObj?.text || '',
        userMessage: userMsgObj,
        assistantMessage: assistantMsgObj,
        session,
        quota: rawQuota ? normalizeQuota(rawQuota) : undefined,
      },
    };
  },

  deleteSession: async (
    sessionId: string,
  ): Promise<ApiResponse<DeleteAiChatSessionResponseData>> => {
    const res = await apiClient.delete<ApiResponse<any>>(`${BASE_URL}/${sessionId}`);
    throwApiErrorIfFailed(res.data);

    const top = (res.data || {}) as any;
    const rawData = top?.data ?? top;
    const rawQuota = top?.quota ?? rawData?.quota;

    return {
      ...res.data,
      data: {
        deletedSessionId: sessionId,
        message: top?.message || rawData?.message,
        quota: rawQuota ? normalizeQuota(rawQuota) : undefined,
      },
    };
  },
};
