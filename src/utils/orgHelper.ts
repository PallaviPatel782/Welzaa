import { CustomerUserProfile } from '../types/api/authTypes';
import { OrgCreditBalanceData } from '../types/api/orgCreditTypes';

export const getOrganizationId = (
  user?: CustomerUserProfile | Record<string, any> | null,
): string | null => {
  const org = user?.organization;
  if (!org) return null;
  if (typeof org === 'string') {
    const trimmed = org.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (typeof org === 'object') {
    return org._id || org.id || null;
  }
  return null;
};

export const isOrganizationUser = (
  user?: CustomerUserProfile | Record<string, any> | null,
): boolean => {
  if (!user) return false;
  if (typeof user.isOrgCustomer === 'boolean') {
    return user.isOrgCustomer || Boolean(getOrganizationId(user));
  }
  return Boolean(getOrganizationId(user));
};

export const getRemainingOrgCredits = (
  orgCreditData?: OrgCreditBalanceData | null,
  user?: CustomerUserProfile | Record<string, any> | null,
): number | null => {
  if (orgCreditData) {
    const direct =
      orgCreditData.remaining ??
      orgCreditData.creditsRemaining ??
      orgCreditData.available ??
      orgCreditData.balance;
    if (typeof direct === 'number' && !isNaN(direct) && direct > 0) {
      return Math.max(0, direct);
    }
    if (
      typeof orgCreditData.credits?.remaining === 'number' &&
      !isNaN(orgCreditData.credits.remaining) &&
      (orgCreditData.credits.remaining > 0 || Number(orgCreditData.credits.allocated ?? 0) > 0)
    ) {
      return Math.max(0, orgCreditData.credits.remaining);
    }
    const poolCredits =
      orgCreditData.availablePoolCredits ??
      orgCreditData.organization?.availablePoolCredits;
    if (typeof poolCredits === 'number' && !isNaN(poolCredits)) {
      return Math.max(0, poolCredits);
    }
    if (typeof direct === 'number' && !isNaN(direct)) {
      return Math.max(0, direct);
    }
    if (typeof orgCreditData.allocated === 'number') {
      const used = Number(orgCreditData.used ?? 0);
      return Math.max(0, orgCreditData.allocated - used);
    }
  }
  if (user?.orgCredits) {
    if (
      typeof user.orgCredits.remaining === 'number' &&
      !isNaN(user.orgCredits.remaining)
    ) {
      return Math.max(0, user.orgCredits.remaining);
    }
    const allocated = Number(user.orgCredits.allocated ?? 0);
    const used = Number(user.orgCredits.used ?? 0);
    return Math.max(0, allocated - used);
  }
  return null;
};

export const buildOrgFinalBookingData = ({
  bookingData,
  serverData,
  expert,
  resolvedCategoryId,
}: {
  bookingData: Record<string, any>;
  serverData: any;
  expert: any;
  resolvedCategoryId?: string;
}) => {
  const serverBookingCode =
    serverData?.bookingCode || serverData?.code || serverData?.booking_code;
  const serverBookingId = serverData?.bookingId || serverData?.id || serverData?._id;
  const code =
    serverBookingCode ||
    (serverBookingId && !/^[0-9a-fA-F]{24}$/.test(serverBookingId)
      ? serverBookingId
      : '') ||
    bookingData?.bookingCode ||
    `WZ${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    ...bookingData,
    ...serverData,
    id: serverBookingId || bookingData?.id || bookingData?._id,
    _id: serverBookingId || bookingData?._id || bookingData?.id,
    categoryId: resolvedCategoryId || serverData?.categoryId || bookingData?.categoryId,
    amount: 0,
    amountPaid: '1 Credit',
    creditsUsed: Number(serverData?.creditsUsed ?? 1),
    isOrgCreditBooking: true,
    expert,
    paymentMethod: 'org_credits',
    bookingCode: code,
    bookingId: code,
  };
};
