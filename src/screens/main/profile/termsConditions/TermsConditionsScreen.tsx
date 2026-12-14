import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { PublicPageView } from '../../../../components/common';

export const TermsConditionsScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  return (
    <PublicPageView
      pageSlug="terms-and-conditions"
      fallbackTitle="Terms & Conditions"
      onBack={() => navigation.goBack()}
    />
  );
};
