import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  OrgCreditBalanceData,
  OrgConsultationsQueryParams,
  OrgConsultationsResponseData,
  OrgConsultationItem,
} from '../types/api/orgCreditTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const BASE_URL = '/api/v1/customer/org-credits';

const extractConsultations = (rawData: any): OrgConsultationItem[] => {
  if (!rawData) return [];
  if (Array.isArray(rawData)) return rawData;
  if (Array.isArray(rawData.consultations)) return rawData.consultations;
  if (Array.isArray(rawData.bookings)) return rawData.bookings;
  if (Array.isArray(rawData.items)) return rawData.items;
  if (Array.isArray(rawData.sessions)) return rawData.sessions;
  if (Array.isArray(rawData.history)) return rawData.history;
  if (Array.isArray(rawData.data)) return rawData.data;
  return [];
};

export const orgCreditsService = {
  getOrgCredits: async (): Promise<ApiResponse<OrgCreditBalanceData>> => {
    const res = await apiClient.get<ApiResponse<any>>(BASE_URL);
    throwApiErrorIfFailed(res.data);

    const top = (res.data || {}) as any;
    const raw = (top.data ?? top) as any;
    const creditsObj = raw.orgCredits || raw.credits || raw.pool || raw;

    const allocated = Number(
      creditsObj?.allocated ?? raw.allocated ?? raw.totalCredits ?? 0,
    );
    const used = Number(
      creditsObj?.used ?? raw.used ?? raw.usedCredits ?? 0,
    );
    const computedRemaining = Math.max(0, allocated - used);
    const personalRemaining = Number(
      creditsObj?.remaining ??
        creditsObj?.balance ??
        creditsObj?.available ??
        raw.remaining ??
        raw.balance ??
        raw.availableCredits ??
        raw.creditsRemaining ??
        computedRemaining,
    );
    const poolCredits =
      raw.organization?.availablePoolCredits !== undefined
        ? Number(raw.organization.availablePoolCredits)
        : raw.availablePoolCredits !== undefined
          ? Number(raw.availablePoolCredits)
          : undefined;

    const remaining =
      allocated > 0 || personalRemaining > 0
        ? personalRemaining
        : poolCredits !== undefined && !isNaN(poolCredits)
          ? Math.max(0, poolCredits)
          : personalRemaining;

    const isInactive =
      raw.organization?.isActive === false || raw.organization?.isSuspended === true;

    const poolStatus = String(
      isInactive
        ? 'inactive'
        : raw.poolStatus ??
          raw.status ??
          raw.organization?.poolStatus ??
          creditsObj?.poolStatus ??
          (remaining <= 0 ? 'exhausted' : remaining <= 4 ? 'low' : 'active'),
    ).toLowerCase();

    const threshold = Number(raw.lowCreditThreshold ?? 4) || 4;
    const isLowCredit = Boolean(
      raw.isLowCredit ??
        creditsObj?.isLowCredit ??
        (remaining <= threshold ||
          poolStatus === 'low' ||
          poolStatus === 'exhausted' ||
          poolStatus === 'inactive'),
    );

    return {
      ...res.data,
      data: {
        ...raw,
        allocated,
        used,
        remaining,
        availablePoolCredits: poolCredits,
        balance: remaining,
        available: remaining,
        organizationName: raw.organization?.name ?? raw.organizationName,
        organizationId: raw.organization?.id ?? raw.organization?._id ?? raw.organizationId,
        poolStatus,
        isLowCredit,
      },
    };
  },

  getOrgConsultations: async (
    params: OrgConsultationsQueryParams = {},
  ): Promise<ApiResponse<OrgConsultationsResponseData>> => {
    const status = params.status || 'all';
    const page = params.page || 1;
    const limit = params.limit || 10;

    const res = await apiClient.get<ApiResponse<any>>(
      `${BASE_URL}/consultations`,
      {
        params: {
          status,
          page,
          limit,
        },
      },
    );
    throwApiErrorIfFailed(res.data);

    const top = (res.data || {}) as any;
    const raw = top.data ?? top;
    const list = extractConsultations(raw);

    const resolvedPage = Number(
      raw?.page ?? raw?.pagination?.page ?? top?.page ?? page,
    );
    const resolvedLimit = Number(
      raw?.limit ?? raw?.pagination?.limit ?? top?.limit ?? limit,
    );
    const resolvedTotal = Number(
      raw?.total ?? raw?.pagination?.total ?? top?.total ?? top?.count ?? list.length,
    );
    const resolvedTotalPages = Number(
      raw?.totalPages ??
        raw?.pagination?.totalPages ??
        top?.totalPages ??
        Math.max(1, Math.ceil(resolvedTotal / Math.max(1, resolvedLimit))),
    );
    const hasMore =
      raw?.hasMore !== undefined
        ? Boolean(raw.hasMore)
        : raw?.pagination?.hasMore !== undefined
          ? Boolean(raw.pagination.hasMore)
          : resolvedPage < resolvedTotalPages;

    return {
      ...res.data,
      data: {
        consultations: list,
        page: resolvedPage,
        limit: resolvedLimit,
        total: resolvedTotal,
        totalPages: resolvedTotalPages,
        hasMore,
        summary: raw?.summary ?? top?.summary,
      },
    };
  },
};
