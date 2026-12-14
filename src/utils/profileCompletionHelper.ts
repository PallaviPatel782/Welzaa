import { CustomerUserProfile } from '../types/api/authTypes';
import {
  ProfileCompletion,
  ProfileCompletionNextAction,
  ProfileCompletionSos,
  ProfileCompletionStep,
} from '../types/api/profileTypes';

export interface ProfileCompletionDetails {
  completedCount: number;
  totalFields: number;
  percentage: number;
  progress: number;
  status: 'incomplete' | 'complete' | string;
  nextAction: ProfileCompletionNextAction | null;
  sos: ProfileCompletionSos;
  steps: ProfileCompletionStep[];
  isSosComplete: boolean;
  isSosIncomplete: boolean;
  isIncomplete: boolean;
  isNameComplete: boolean;
  isMobileComplete: boolean;
  isDobComplete: boolean;
  isPhotoComplete: boolean;
  isEmailComplete: boolean;
  isGenderComplete: boolean;
  isAddressComplete: boolean;
}

export const calculateProfileCompletion = (
  user?: CustomerUserProfile | any,
  _savedAddressesCount = 0,
): ProfileCompletionDetails => {
  const backendCompletion: ProfileCompletion | undefined =
    user?.profileCompletion ||
    user?.customer?.profileCompletion ||
    user?.data?.customer?.profileCompletion ||
    user?.data?.profileCompletion;

  if (backendCompletion) {
    const completedStepsCount = backendCompletion.completedSteps ?? 0;
    const totalStepsCount = backendCompletion.totalSteps ?? 9;
    const percentageValue = backendCompletion.percent ?? 0;
    const statusValue = backendCompletion.status || 'incomplete';
    const nextActionValue = backendCompletion.nextAction || null;
    const stepsList: ProfileCompletionStep[] = Array.isArray(backendCompletion.steps)
      ? backendCompletion.steps
      : [];

    const sosData: ProfileCompletionSos = backendCompletion.sos || {
      status: 'incomplete',
      contactsAdded: 0,
      maxContacts: 2,
    };

    const isSosComplete =
      sosData.status === 'complete' && (sosData.contactsAdded ?? 0) > 0;

    const isSosIncomplete =
      sosData.status === 'incomplete' || (sosData.contactsAdded ?? 0) === 0;

    const incompleteFlag =
      statusValue !== 'complete' ||
      nextActionValue !== null ||
      percentageValue < 100;

    return {
      completedCount: completedStepsCount,
      totalFields: totalStepsCount,
      percentage: percentageValue,
      progress: Math.max(0, Math.min(1, percentageValue / 100)),
      status: statusValue,
      nextAction: nextActionValue,
      sos: sosData,
      steps: stepsList,
      isSosComplete,
      isSosIncomplete,
      isIncomplete: incompleteFlag,
      isNameComplete: Boolean(
        user?.name &&
        String(user.name).trim().length > 0 &&
        String(user.name).trim().toLowerCase() !== 'welzaa user',
      ),
      isMobileComplete: Boolean(user?.mobile),
      isDobComplete: Boolean(user?.dob || user?.dateOfBirth),
      isPhotoComplete: Boolean(
        user?.profileImage &&
        !String(user.profileImage).includes('no-image-found'),
      ),
      isEmailComplete: Boolean(user?.email && String(user.email).includes('@')),
      isGenderComplete: Boolean(user?.gender),
      isAddressComplete: Boolean(
        (user?.addresses && user.addresses.length > 0) || user?.city,
      ),
    };
  }

  return {
    completedCount: 0,
    totalFields: 9,
    percentage: 0,
    progress: 0,
    status: 'incomplete',
    nextAction: {
      key: 'emergency_contact_1',
      title: 'Complete your SOS Details',
      screen: 'sos_details',
    },
    sos: {
      status: 'incomplete',
      contactsAdded: 0,
      maxContacts: 2,
    },
    steps: [],
    isSosComplete: false,
    isSosIncomplete: true,
    isIncomplete: true,
    isNameComplete: false,
    isMobileComplete: false,
    isDobComplete: false,
    isPhotoComplete: false,
    isEmailComplete: false,
    isGenderComplete: false,
    isAddressComplete: false,
  };
};
