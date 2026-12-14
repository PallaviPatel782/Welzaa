import React from 'react';

export type SessionTab = 'upcoming' | 'completed' | 'cancelled';

export interface GoalItem {
  id: string;
  title: string;
  subtitle: string;
}

export interface SessionData {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  sessionType: string;
  price: string;
  duration: string;
  profileImage?: string | null;
  doctorImage?: string | null;
  avatarKey?: string;
  AvatarComponent?: React.FC<any>;
  isInstant?: boolean;
  dateTime?: string;
  amountPaid?: string;
  bookingId?: string;
  bookingCode?: string;
  status: 'upcoming' | 'completed' | 'cancelled' | 'missed' | 'pending' | 'accepted' | 'confirmed';
  statusLabel?: string;
  missed?: {
    message?: string;
    [key: string]: any;
  };
  missedMessage?: string;
  summary?: string;
  goals?: GoalItem[];
  cancelledDate?: string;
  cancelReason?: string;
  cancelReasonSubtext?: string;
  additionalNote?: string;
  cancellation?: {
    by?: 'system' | 'expert' | 'customer' | string;
    reason?: string;
    at?: string;
    refundAmount?: number;
    additionalNote?: string;
  };
  bookingType?: 'instant' | 'scheduled' | string;
  expert?: any;
  amount?: any;
  refundPreview?: any;
  refundIfCancelledNow?: any;
  canJoin?: boolean;
  canCancel?: boolean;
  canReschedule?: boolean;
  joinMessage?: string;
  cancelMessage?: string;
  rescheduleMessage?: string;
  review?: any;
  [key: string]: any;
}

export interface CancellationReason {
  id: string;
  title: string;
  subtext: string;
}
