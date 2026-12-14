import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { PublicPageView } from '../../../../components/common';

export const RefundPolicyScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  return (
    <PublicPageView
      pageSlug="cancellation-refund-policy"
      fallbackTitle="Cancellation & Refund Policy"
      onBack={() => navigation.goBack()}
    />
  );
};
