export type ChatSenderRole = 'customer' | 'expert' | 'user' | 'doctor' | string;

export interface ChatMessageItem {
  id: string;
  _id?: string;
  bookingId?: string;
  senderId?: string;
  senderModel?: ChatSenderRole;
  senderRole?: ChatSenderRole;
  senderType?: ChatSenderRole;
  role?: ChatSenderRole;
  sender?: ChatSenderRole | { _id?: string; id?: string; name?: string; role?: string };
  senderName?: string;
  message?: string;
  text?: string;
  content?: string;
  attachmentUrl?: string | null;
  attachmentType?: string | null;
  attachmentName?: string | null;
  createdAt?: string;
  updatedAt?: string;
  timestamp?: string;
  sentAt?: string;
  [key: string]: any;
}

export interface ChatHistoryData {
  messages: ChatMessageItem[];
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  hasMore?: boolean;
  canSend?: boolean;
  chatExpired?: boolean;
  expiresAt?: string;
  [key: string]: any;
}

export interface SendChatMessagePayload {
  bookingId: string;
  message?: string;
  text?: string;
  attachmentUrl?: string;
}

export interface ChatAttachmentFile {
  uri: string;
  name?: string;
  type?: string;
}

export interface UploadChatAttachmentData {
  attachmentUrl?: string;
  url?: string;
  fileUrl?: string;
  path?: string;
  fileName?: string;
  mimeType?: string;
  [key: string]: any;
}
