import { ProfileCompletion } from './profileTypes';

export interface RegisterSendOtpPayload {
  mobile: string;
  countryCode?: string;
  dateOfBirth?: string;
  dob?: string;
  referralCode?: string;
}

export interface RegisterVerifyOtpPayload {
  mobile: string;
  otp: string;
  role?: string;
}

export interface LoginSendOtpPayload {
  mobile: string;
  role?: string;
}

export interface LoginVerifyOtpPayload {
  mobile: string;
  otp: string;
  role?: string;
}

export interface ParentSendOtpPayload {
  customerId: string;
  parentName: string;
  relationship: string;
  parentMobile: string;
  parentEmail?: string;
  consent?: boolean;
}

export interface ResendOtpPayload {
  mobile: string;
  purpose: 'register' | 'login';
}

export type ParentResendOtpPayload =
  | ParentSendOtpPayload
  | {
      parentMobile?: string;
      mobile?: string;
    };

export interface ParentVerifyOtpPayload {
  parentMobile: string;
  otp: string;
}

export interface RefreshTokenPayload {
  refreshToken: string;
}

export interface LogoutPayload {
  deviceToken?: string;
  allDevices?: boolean;
}

export interface CustomerOnboarding {
  isMinor?: boolean;
  parentConsentPending?: boolean;
  nextStep?: string;
  completed?: boolean;
  pendingOptionalSteps?: string[];
}

export interface CustomerUserProfile {
  id?: string;
  _id?: string;
  mobile?: string;
  name?: string;
  email?: string;
  gender?: string;
  city?: string;
  state?: string;
  profileImage?: string | null;
  dateOfBirth?: string;
  dob?: string;
  referralCode?: string | null;
  myReferralCode?: string;
  aadharUploaded?: boolean;
  location?: any;
  currentLocation?: any;
  concerns?: any[];
  parentVerificationDone?: boolean;
  parentGuardian?: any;
  profileCompletion?: ProfileCompletion;
  onboarding?: CustomerOnboarding;
  isMinor?: boolean;
  isOrgCustomer?: boolean;
  preventScreenCapture?: boolean;
  allowScreenCapture?: boolean;
  organization?:
    | string
    | {
        _id?: string;
        id?: string;
        name?: string;
        type?: string;
        industry?: string;
        isActive?: boolean;
        isSuspended?: boolean;
        orgTotalCredits?: number;
        orgUsedCredits?: number;
        orgAvailableCredits?: number;
        [key: string]: any;
      }
    | null;
  orgCredits?: {
    allocated?: number;
    used?: number;
    remaining?: number;
    orgAvailableCredits?: number;
    [key: string]: any;
  } | null;
  parentInfo?: {
    parentName?: string;
    relationship?: string;
    parentMobile?: string;
    parentEmail?: string;
  };
}
