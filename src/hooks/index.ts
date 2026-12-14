export * from './useGooglePlaces';
export * from './queries/useProfileQueries';
export * from './queries/useMoodQueries';
export * from './queries/useJournalQueries';
export * from './queries/useFaqQueries';
export * from './queries/usePublicPageQueries';
export * from './queries/useSosQueries';
export * from './queries/useFeedbackQueries';
export * from './queries/useCouponQueries';
export * from './queries/useWalletQueries';
export * from './queries/useNotificationQueries';
export * from './queries/useReferralQueries';
export * from './queries/useBannerQueries';
export * from './queries/useHomeQueries';
export * from './queries/useAccountDeletionQueries';
export * from './queries/useExpertQueries';
export * from './queries/useBookingQueries';
export * from './queries/useOrgCreditQueries';
export * from './queries/useChatQueries';
export * from './queries/useAiChatQueries';
export * from './mutations/useProfileMutations';
export * from './mutations/useAuthMutations';
export * from './mutations/useMoodMutations';
export * from './mutations/useJournalMutations';
export * from './mutations/useSosMutations';
export * from './mutations/useFeedbackMutations';
export * from './mutations/useCouponMutations';
export * from './mutations/useWalletMutations';
export * from './mutations/useNotificationMutations';
export * from './mutations/useAccountDeletionMutations';
export * from './mutations/useBookingMutations';
export * from './mutations/useChatMutations';
export * from './mutations/useAiChatMutations';

import { useState, useEffect } from 'react';

export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};
