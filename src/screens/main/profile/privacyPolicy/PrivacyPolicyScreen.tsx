import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { PublicPageView } from '../../../../components/common';

export const PrivacyPolicyScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  return (
    <PublicPageView
      pageSlug="privacy-policy"
      fallbackTitle="Privacy Policy"
      onBack={() => navigation.goBack()}
    />
  );
};
