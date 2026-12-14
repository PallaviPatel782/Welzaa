import { AuthStackParamList } from '../navigation/types';

export const getOnboardingRoute = (
  user: any,
): { screen: keyof AuthStackParamList; params?: any } | 'Main' => {
  if (!user) return { screen: 'Signup' };

  const onboarding = user.onboarding;
  if (!onboarding) {
    return 'Main';
  }

  const isCompleted =
    onboarding?.completed === true ||
    (typeof onboarding?.nextStep === 'string' &&
      onboarding.nextStep.toLowerCase() === 'completed');

  if (isCompleted) {
    return 'Main';
  }

  let isMinor = false;
  if (onboarding?.isMinor !== undefined) {
    isMinor = Boolean(onboarding.isMinor);
  } else if (user?.isMinor !== undefined) {
    isMinor = Boolean(user.isMinor);
  } else if (user?.dateOfBirth || user?.dob) {
    const dob = new Date(user.dateOfBirth || user.dob);
    if (!isNaN(dob.getTime())) {
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      isMinor = age < 18;
    }
  }

  const nextStep = (onboarding?.nextStep || '').toLowerCase().trim();

  if (isMinor) {
    const isParentConsentDone = Boolean(
      user.parentVerificationDone ||
        user.parentGuardian?.consentGiven ||
        (onboarding?.parentConsentPending === false &&
          nextStep !== 'parent_consent' &&
          nextStep !== 'parentconsent' &&
          nextStep !== 'parent'),
    );

    if (
      !isParentConsentDone ||
      nextStep === 'parent_consent' ||
      nextStep === 'parentconsent' ||
      nextStep === 'parent' ||
      onboarding?.parentConsentPending === true
    ) {
      return { screen: 'ParentConsent' };
    }
  }

  if (
    nextStep === 'parent_consent' ||
    nextStep === 'parentconsent' ||
    nextStep === 'parent'
  ) {
    return { screen: 'ParentConsent' };
  }

  if (
    nextStep === 'location' ||
    nextStep === 'location_access' ||
    nextStep === 'locationaccess'
  ) {
    return { screen: 'LocationAccess' };
  }

  if (
    nextStep === 'profile' ||
    nextStep === 'profile_setup' ||
    nextStep === 'profilesetup'
  ) {
    return {
      screen: 'ProfileSetup',
      params: {
        selectedLocation: user.location?.label || user.location?.village,
      },
    };
  }

  if (nextStep === 'completed') {
    return 'Main';
  }

  const isLocationDone = Boolean(
    (user.location?.latitude && user.location?.latitude !== 0) ||
      (user.location?.label && user.location?.label.trim() !== '') ||
      (user.city && user.city.trim() !== '') ||
      (Array.isArray(user.addresses) && user.addresses.length > 0),
  );

  if (!isLocationDone) {
    return { screen: 'LocationAccess' };
  }

  const isProfileDone = Boolean(
    user.name &&
      user.name.trim() !== '' &&
      user.gender &&
      user.gender.trim() !== '',
  );

  if (!isProfileDone) {
    return {
      screen: 'ProfileSetup',
      params: {
        selectedLocation: user.location?.label || user.location?.village,
      },
    };
  }

  return 'Main';
};
