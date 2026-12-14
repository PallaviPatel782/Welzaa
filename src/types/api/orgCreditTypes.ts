export type OrgConsultationStatusFilter =
  | 'all'
  | 'upcoming'
  | 'completed'
  | 'cancelled';

export interface OrgCreditBalanceData {
  allocated?: number;
  used?: number;
  remaining?: number;
  availablePoolCredits?: number;
  balance?: number;
  available?: number;
  creditsRemaining?: number;
  hasOrganization?: boolean;
  poolStatus?: 'active' | 'low' | 'exhausted' | 'inactive' | string;
  isLowCredit?: boolean;
  lowCreditThreshold?: number;
  organizationId?: string;
  organizationName?: string;
  organization?: {
    id?: string;
    _id?: string;
    name?: string;
    type?: string;
    isActive?: boolean;
    isSuspended?: boolean;
    availablePoolCredits?: number;
    poolStatus?: string;
    [key: string]: any;
  };
  credits?: {
    allocated?: number;
    used?: number;
    remaining?: number;
    updatedAt?: string | null;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface OrgConsultationItem {
  id?: string;
  _id?: string;
  bookingId?: string;
  bookingCode?: string;
  title?: string;
  category?: string;
  categoryName?: string;
  subCategory?: string;
  sessionType?: string;
  status?: string;
  statusLabel?: string;
  creditsUsed?: number;
  creditUsed?: number;
  date?: string;
  startTime?: string;
  endTime?: string;
  scheduledAt?: string;
  createdAt?: string;
  expert?: {
    id?: string;
    _id?: string;
    name?: string;
    displayName?: string;
    professionalTitle?: string;
    profileImage?: string | null;
  } | null;
  expertName?: string;
  doctorName?: string;
  [key: string]: any;
}

export interface OrgConsultationsQueryParams {
  status?: OrgConsultationStatusFilter;
  page?: number;
  limit?: number;
}

export interface OrgConsultationsSummary {
  totalBookings?: number;
  completedSessions?: number;
  upcomingSessions?: number;
  cancelledOrDeclinedSessions?: number;
  creditsConsumed?: number;
}

export interface OrgConsultationsResponseData {
  consultations: OrgConsultationItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
  summary?: OrgConsultationsSummary;
}

export interface OrgScheduleBookingRequest {
  expertId: string;
  date: string;
  slotId: string;
  duration: number;
  mode: 'online' | 'offline';
  channel: 'video' | 'audio' | 'chat' | 'in_person';
  categoryName?: string;
}

export interface OrgInstantBookingRequest {
  duration: number;
  expertId?: string;
  expertType: 'welzaa';
  category?: string;
  subCategory?: string;
  channel: 'video' | 'audio' | 'chat' | 'in_person';
  categoryName?: string;
}
