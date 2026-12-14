export interface BookingQuoteRequest {
  expertId?: string;
  duration: 15 | 45 | number;
  couponCode?: string;
}

export interface BookingQuoteData {
  price: number;
  discount: number;
  finalAmount: number;
  taxableAmount?: number;
  walletBalance: number;
  shortfall: number;
  gst?: number;
  gstAmount?: number;
  gstPercent?: number;
  gstRate?: number;
  tax?: number;
  taxAmount?: number;
  taxPercent?: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  subTotal?: number;
  subtotal?: number;
  gstIncluded?: boolean;
  couponApplied?: boolean;
  couponCode?: string;
  currency?: string;
  onlinePaymentAvailable?: boolean;
  canPayWithWallet?: boolean;
  canBookWithWallet?: boolean;
  [key: string]: any;
}

export interface BookingPaymentOrderRequest {
  expertId?: string;
  duration: number;
  couponCode?: string;
}

export interface BookingPaymentOrderData {
  orderId: string;
  amount: number;
  keyId: string;
  currency?: string;
  amountPaise?: number;
  [key: string]: any;
}

export interface ScheduleBookingRequest {
  expertId: string;
  date: string;
  slotId: string;
  duration: 15 | 30 | 45 | number;
  mode: 'online' | 'offline';
  channel: 'video' | 'audio' | 'chat' | 'in_person';
  couponCode?: string;
  paymentMethod?: 'wallet' | 'online' | string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  [key: string]: any;
}

export interface InstantBookingRequest {
  duration: 15 | 30 | 45 | number;
  expertId?: string;
  expertType?: 'welzaa' | 'marketplace' | string;
  category?: string;
  subCategory?: string;
  channel?: 'video' | 'audio' | 'chat';
  couponCode?: string;
  consultancyMode?: 'online' | 'offline';
  paymentMethod?: 'wallet' | 'online' | 'razorpay' | string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  [key: string]: any;
}

export interface InstantBookingData {
  bookingId?: string;
  bookingCode?: string;
  id?: string;
  _id?: string;
  status?: string;
  searchStatus?: 'searching' | 'accepted' | 'rejected' | 'expired' | 'confirmed';
  amount?: number;
  expert?: any;
  roomId?: string;
  channel?: string;
  category?: string;
  subCategory?: string;
  createdAt?: string;
  [key: string]: any;
}

export type BookingTab = 'upcoming' | 'completed' | 'cancelled';

export interface BookingExpertInfo {
  id?: string;
  _id?: string;
  name?: string;
  displayName?: string;
  profileImage?: string | null;
  professionalTitle?: string;
  speciality?: string;
  specialties?: string[];
  rating?: number;
  phone?: string;
}

export interface BookingRefundPreview {
  percent: number;
  amount: number;
  reason?: string;
  eligible?: boolean;
}

export interface BookingReviewInfo {
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface BookingItem {
  id: string;
  _id?: string;
  bookingId?: string;
  bookingCode?: string;
  status: 'upcoming' | 'completed' | 'cancelled' | 'missed' | string;
  statusLabel?: string;
  searchStatus?: 'searching' | 'accepted' | 'rejected' | 'expired' | 'confirmed';
  searchProgress?: {
    step?: number | string;
    label?: string;
    secondsLeft?: number;
    [key: string]: any;
  };
  secondsLeft?: number;
  missed?: {
    message?: string;
    [key: string]: any;
  };
  missedMessage?: string;
  expertId?: string;
  expert?: BookingExpertInfo;
  doctorName?: string;
  specialty?: string;
  category?: string;
  subCategory?: string;
  sessionType?: 'instant' | 'schedule' | string;
  mode?: 'online' | 'offline' | string;
  channel?: 'video' | 'audio' | 'chat' | 'in_person' | string;
  duration?: number | string;
  durationMinutes?: number;
  date?: string;
  time?: string;
  startTime?: string;
  endTime?: string;
  amount?: number;
  price?: number | string;
  amountPaid?: string | number;
  createdAt?: string;
  canJoin?: boolean;
  canCancel?: boolean;
  canReschedule?: boolean;
  refundPreview?: BookingRefundPreview;
  review?: BookingReviewInfo;
  expertSummary?: string;
  summary?: string;
  goals?: Array<{ id: string; title: string; subtitle: string }>;
  roomId?: string;
  joinChannel?: string;
  cancelReason?: string;
  cancelReasonSubtext?: string;
  additionalNote?: string;
  cancelledDate?: string;
  [key: string]: any;
}

export interface BookingListResponseData {
  bookings?: BookingItem[];
  items?: BookingItem[];
  sessions?: BookingItem[];
  total?: number;
  page?: number;
  totalPages?: number;
  count?: number;
}

export interface CancelBookingRequest {
  reason: string;
  additionalNote?: string;
}

export interface RescheduleBookingRequest {
  date: string;
  slotId: string;
}

export interface JoinBookingData {
  roomId: string;
  channel: string;
  token?: string;
  livekitToken?: string;
  accessToken?: string;
  serverUrl?: string;
  url?: string;
  wsUrl?: string;
  livekitUrl?: string;
  canJoin?: boolean;
  [key: string]: any;
}

export interface SubmitReviewRequest {
  rating: number;
  comment?: string;
}

export interface InvoiceLineItem {
  label: string;
  amount: number;
}

export interface InvoiceData {
  invoiceId?: string;
  invoiceNumber?: string;
  bookingId?: string;
  date?: string;
  customerName?: string;
  expertName?: string;
  serviceName?: string;
  duration?: number | string;
  price?: number;
  amount?: number;
  discount?: number;
  taxableAmount?: number;
  gstPercent?: number;
  gstAmount?: number;
  tax?: number;
  finalAmount?: number;
  total?: number;
  refunded?: number;
  lines?: InvoiceLineItem[];
  paymentMethod?: string;
  paymentStatus?: string;
  downloadUrl?: string;
  pdfUrl?: string;
  [key: string]: any;
}

export interface QuestionOptionItem {
  id?: string;
  text?: string;
  title?: string;
  label?: string;
  value?: string;
}

export interface BookingQuestionItem {
  id: string;
  _id?: string;
  questionId?: string;
  question?: string;
  text?: string;
  title?: string;
  options: (string | QuestionOptionItem)[];
  type?: 'single' | 'multi';
  required?: boolean;
}

export interface QuestionSetData {
  setId?: string;
  id?: string;
  _id?: string;
  categoryId?: string;
  category?: string;
  title?: string;
  questions: BookingQuestionItem[];
}

export interface SaveAnswersRequest {
  setId?: string;
  answers: Array<{
    questionId: string;
    selected: string[];
    freeText?: string;
  }>;
}

export interface SavedAnswerItem {
  questionId: string;
  questionText?: string;
  selected: string[];
}

export interface SavedAnswersResponseData {
  setId?: string;
  bookingId?: string;
  answers: SavedAnswerItem[];
}

