import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  ChatAttachmentFile,
  ChatHistoryData,
  ChatMessageItem,
  SendChatMessagePayload,
  UploadChatAttachmentData,
} from '../types/api/chatTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const BASE_URL = '/api/v1/chat';

const extractMessages = (rawData: any): ChatMessageItem[] => {
  if (!rawData) return [];
  if (Array.isArray(rawData)) return rawData;
  if (Array.isArray(rawData.messages)) return rawData.messages;
  if (Array.isArray(rawData.items)) return rawData.items;
  if (Array.isArray(rawData.data)) return rawData.data;
  if (Array.isArray(rawData.chat)) return rawData.chat;
  return [];
};

const normalizeMessage = (raw: any, index: number): ChatMessageItem => {
  const id = String(raw?.id || raw?._id || raw?.messageId || `msg_${index}`);
  const textValue = raw?.message ?? raw?.text ?? raw?.content ?? '';
  return {
    ...raw,
    id,
    _id: raw?._id || id,
    message: typeof textValue === 'string' ? textValue : '',
    text: typeof textValue === 'string' ? textValue : '',
    attachmentUrl: raw?.attachmentUrl || raw?.attachment || raw?.fileUrl || null,
    createdAt: raw?.createdAt || raw?.sentAt || raw?.timestamp,
  };
};

export const chatService = {
  getChatHistory: async (
    bookingId: string,
    page = 1,
    limit = 50,
  ): Promise<ApiResponse<ChatHistoryData>> => {
    const res = await apiClient.get<ApiResponse<any>>(`${BASE_URL}/${bookingId}`, {
      params: { page, limit },
    });
    throwApiErrorIfFailed(res.data);

    const topLevel = (res.data || {}) as any;
    const rawData = topLevel?.data ?? topLevel;
    const rawMessages = extractMessages(rawData);
    const messages = rawMessages.map(normalizeMessage);

    const normalizedData: ChatHistoryData = {
      ...(typeof rawData === 'object' && !Array.isArray(rawData) ? rawData : {}),
      messages,
      page: rawData?.page ?? rawData?.pagination?.page ?? topLevel?.page ?? page,
      limit: rawData?.limit ?? rawData?.pagination?.limit ?? topLevel?.limit ?? limit,
      total: rawData?.total ?? rawData?.pagination?.total ?? topLevel?.total ?? topLevel?.count,
      totalPages: rawData?.totalPages ?? rawData?.pagination?.totalPages ?? topLevel?.totalPages,
      hasMore: rawData?.hasMore ?? rawData?.pagination?.hasMore ?? topLevel?.hasMore,
    };

    return {
      ...res.data,
      data: normalizedData,
    };
  },

  sendMessage: async (
    payload: SendChatMessagePayload,
  ): Promise<ApiResponse<ChatMessageItem>> => {
    const cleanText = (payload.message ?? payload.text ?? '').trim();
    const body: SendChatMessagePayload = {
      bookingId: payload.bookingId,
    };

    if (cleanText) {
      body.message = cleanText;
      body.text = cleanText;
    }

    if (payload.attachmentUrl) {
      body.attachmentUrl = payload.attachmentUrl;
    }

    const res = await apiClient.post<ApiResponse<any>>(`${BASE_URL}/send`, body);
    throwApiErrorIfFailed(res.data);

    const rawMsg = res.data?.data?.message && typeof res.data.data.message === 'object'
      ? res.data.data.message
      : res.data?.data?.chatMessage || res.data?.data || {};

    return {
      ...res.data,
      data: normalizeMessage(rawMsg, Date.now()),
    };
  },

  uploadAttachment: async (
    bookingId: string,
    file: ChatAttachmentFile,
  ): Promise<ApiResponse<UploadChatAttachmentData>> => {
    const formData = new FormData();
    const filename = file.name || file.uri.split('/').pop() || `attachment_${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const inferredType = match
      ? match[1].toLowerCase() === 'pdf'
        ? 'application/pdf'
        : `image/${match[1].toLowerCase()}`
      : 'image/jpeg';

    formData.append('file', {
      uri: file.uri,
      name: filename,
      type: file.type || inferredType,
    } as any);

    const res = await apiClient.post<ApiResponse<UploadChatAttachmentData>>(
      `${BASE_URL}/${bookingId}/attachment`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    throwApiErrorIfFailed(res.data);

    const raw = (res.data?.data || res.data || {}) as any;
    const attachmentUrl =
      raw.attachmentUrl || raw.url || raw.fileUrl || raw.path || '';

    return {
      ...res.data,
      data: {
        ...raw,
        attachmentUrl,
      },
    };
  },
};
