export interface CustomerProfileLocationPayload {
  label: string;
  village?: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  currentLatitude?: number;
  currentLongitude?: number;
}

export interface UpdateCustomerProfilePayload {
  name: string;
  email?: string;
  gender?: string;
  profileImage?: {
    uri: string;
    name?: string;
    type?: string;
  } | string;
}

export interface DeviceTokenPayload {
  token: string;
  platform: 'android' | 'ios';
}

export interface DeleteAccountPayload {
  reason: string;
}

export interface PersonalInfoPayload {
  name: string;
  email?: string;
  dateOfBirth?: string;
  aadharFront?: {
    uri: string;
    name?: string;
    type?: string;
  } | string;
  parentName?: string;
  relationship?: string;
  parentEmail?: string;
  parentMobile?: string;
}

export interface UpdateConcernsPayload {
  concernIds?: string[];
  skip?: boolean;
}

export interface ProfileCompletionNextAction {
  key: string;
  title: string;
  screen: string;
}

export interface ProfileCompletionSos {
  status: 'incomplete' | 'complete' | string;
  contactsAdded: number;
  maxContacts: number;
}

export interface ProfileCompletionStep {
  key: string;
  label: string;
  done: boolean;
}

export interface ProfileCompletion {
  percent: number;
  completedSteps: number;
  totalSteps: number;
  status: 'incomplete' | 'complete' | string;
  nextAction: ProfileCompletionNextAction | null;
  sos: ProfileCompletionSos;
  steps?: ProfileCompletionStep[];
}

export interface CustomerProfileData {
  id?: string;
  _id?: string;
  name?: string;
  mobile?: string;
  email?: string;
  gender?: string;
  profileImage?: string;
  dob?: string;
  isMinor?: boolean;
  profileCompletion?: ProfileCompletion;
  location?: {
    label?: string;
    village?: string;
    city?: string;
    state?: string;
    pincode?: string;
    latitude?: number;
    longitude?: number;
    currentLatitude?: number;
    currentLongitude?: number;
  };
  concerns?: string[];
  aadhar?: {
    aadharFront?: string;
    verified?: boolean;
    name?: string;
  };
  onboarding?: {
    isMinor?: boolean;
    parentConsentPending?: boolean;
    nextStep?: string;
    completed?: boolean;
    pendingOptionalSteps?: string[];
  };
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
}

export interface ConcernData {
  id?: string;
  _id?: string;
  label?: string;
  name?: string;
  title?: string;
  icon?: string | null;
  selected?: boolean;
}

export interface AadharResponseData {
  aadharFront?: string;
  verified?: boolean;
  name?: string;
}

export interface AddressItem {
  id: string;
  _id?: string;
  title: string;
  addressLine: string;
  village?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
}

export interface CreateAddressPayload {
  title: string;
  addressLine: string;
  village?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  makeDefault?: boolean;
}

export interface UpdateAddressPayload {
  title?: string;
  addressLine?: string;
  village?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  makeDefault?: boolean;
  isDefault?: boolean;
}

export interface AddressesResponseData {
  addresses?: AddressItem[];
  onboarding?: {
    isMinor?: boolean;
    parentConsentPending?: boolean;
    nextStep?: string;
    completed?: boolean;
  };
}
