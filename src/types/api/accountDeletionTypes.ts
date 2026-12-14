export interface AccountDeletionBlocker {
  code?: string;
  type?: string;
  message: string;
  [key: string]: any;
}

export interface AccountDeletionWalletInfo {
  balance: number;
  canWithdraw?: boolean;
  minWithdraw?: number;
  [key: string]: any;
}

export interface AccountDeletionActivityData {
  mood?: number;
  journal?: number;
  notifications?: number;
  [key: string]: number | undefined;
}

export interface AccountDeletionDisclaimer {
  version: string;
  title: string;
  points: string[];
}

export interface AccountDeletionInfoData {
  canDelete: boolean;
  blockers: AccountDeletionBlocker[];
  wallet: AccountDeletionWalletInfo;
  activityData: AccountDeletionActivityData;
  clearScopes: string[];
  hasEmail: boolean;
  disclaimer: AccountDeletionDisclaimer;
}

export interface ClearAccountDataPayload {
  scopes?: string[];
}

export interface SendDeletionOtpResponseData {
  retryAfter?: number;
  expiresIn?: number;
  [key: string]: any;
}

export interface ConfirmAccountDeletionPayload {
  otp: string;
  acknowledgeDisclaimer: boolean;
  disclaimerVersion: string;
  forfeitWalletBalance?: boolean;
}

export interface ConfirmAccountDeletionResponseData {
  emailSent?: boolean;
  forfeitedBalance?: number;
}

