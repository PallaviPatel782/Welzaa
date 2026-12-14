import React, { useState, useMemo } from 'react';
import { ScrollView, RefreshControl, ActivityIndicator, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, BottomWave } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import {
  ReferHeader,
  ReferralCodeCard,
  ReferralList,
} from '../../../../components/profile';
import { useReferralsQuery, useCustomerProfileQuery } from '../../../../hooks';
import useAuthStore from '../../../../store/useAuthStore';
import { styles } from './styles';

export const ReferAFriendScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const storeUser = useAuthStore((state) => state.user);
  const profileQuery = useCustomerProfileQuery();
  const rawProfile = profileQuery.data?.data;
  const userObj: any = (rawProfile as any)?.customer || rawProfile || storeUser;

  const {
    data: referralsData,
    isLoading: isReferralsLoading,
    refetch: refetchReferrals,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useReferralsQuery();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchReferrals(), profileQuery.refetch()]);
    setIsRefreshing(false);
  };

  const allFriends = useMemo(() => {
    if (!referralsData?.pages) return [];
    return referralsData.pages.flatMap((page) => page?.data?.friends || []);
  }, [referralsData]);

  const summary = referralsData?.pages?.[0]?.data;
  const referralCode =
    summary?.referralCode ||
    userObj?.myReferralCode ||
    userObj?.referralCode ||
    '';
  const rewardPerReferral = summary?.rewardPerReferral ?? 0;
  const totalReferred = summary?.totalReferred ?? allFriends.length;
  const totalEarned = summary?.totalEarned ?? 0;

  const handleScroll = (event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const isCloseToBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 40;
    if (isCloseToBottom && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
      renderBackground={() => <BottomWave />}
    >
      <AppHeader title="Refer A Friend" onBackPress={() => navigation.goBack()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={400}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <ReferHeader />

        <ReferralCodeCard
          referralCode={referralCode}
          rewardPerReferral={rewardPerReferral}
          totalEarned={totalEarned}
          shareUrl={summary?.shareUrl}
          appLink={summary?.appLink}
          androidAppLink={summary?.androidAppLink}
          iosAppLink={summary?.iosAppLink}
        />

        <ReferralList
          friends={allFriends}
          totalReferred={totalReferred}
          totalEarned={totalEarned}
          isLoading={isReferralsLoading}
        />

        {isFetchingNextPage && (
          <View style={styles.paginationLoadingContainer}>
            <ActivityIndicator color={theme.colors.purple} size="small" />
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};
