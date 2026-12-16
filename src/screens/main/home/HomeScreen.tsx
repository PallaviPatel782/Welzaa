import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  ScrollView,
  StatusBar,
  Linking,
  Platform,
  RefreshControl,
  AppState,
  AppStateStatus,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect, useIsFocused } from '@react-navigation/native';
import { styles } from './styles';
import { theme } from '../../../config/theme';
import { AppText } from '../../../components/common';

import {
  HomeHeader,
  ExpertTabSelector,
  UpcomingSessionCard,
  ExploreCategoriesGrid,
  ArticlesSection,
  DailyQuoteCard,
  MoodCheckInModal,
  MoodToggleBar,
  MoodLogData,
  CategoryItem,
  ArticleItem,
  HomeBannerCarousel,
} from '../../../components/home';
import { useAddressStore } from '../../../store/useAddressStore';
import useAuthStore from '../../../store/useAuthStore';
import { useNetworkStore } from '../../../store/useNetworkStore';
import { useCustomerHomeQuery } from '../../../hooks/queries/useHomeQueries';
import { useCustomerProfileQuery } from '../../../hooks/queries/useProfileQueries';
import { appQueryClient } from '../../../api/queryClient';
import { queryKeys } from '../../../hooks/queries/queryKeys';
import { BannerItem } from '../../../types/api/bannerTypes';
import { getOnboardingRoute } from '../../../utils/onboardingHelper';
import { isOrganizationUser } from '../../../utils/orgHelper';
import { getErrorMessage } from '../../../utils/error';

const isRateLimitError = (err: any): boolean => {
  const status = err?.statusCode || err?.response?.status || err?.status;
  if (status === 429) return true;
  const msg = String(err?.message || err?.rawResponse?.message || '').toLowerCase();
  return msg.includes('too many requests');
};

const getRetryAfterMs = (err: any): number => {
  const sec = Number(err?.rawResponse?.retryAfter ?? err?.retryAfter ?? 60);
  return Math.max(15, isNaN(sec) ? 60 : sec) * 1000;
};

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [isMoodModalVisible, setIsMoodModalVisible] = useState<boolean>(false);
  const [lastLoggedDate, setLastLoggedDate] = useState<string>('');
  const [isToggleDismissed, setIsToggleDismissed] = useState<boolean>(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState<boolean>(false);
  const lastFocusRefreshRef = useRef<number>(Date.now());
  const rateLimitedUntilRef = useRef<number>(0);

  useEffect(() => {
    if (Platform.OS === 'android') {
      (StatusBar as any).setBackgroundColor?.(theme.colors.cream);
    }
  }, []);

  const storeUser = useAuthStore(state => state.user);
  const isOnline = useNetworkStore(state => state.isOnline);
  const checkConnection = useNetworkStore(state => state.checkConnection);

  const homeQuery = useCustomerHomeQuery();
  const profileQuery = useCustomerProfileQuery();
  const { refetch: refetchHome } = homeQuery;
  const { refetch: refetchProfile } = profileQuery;
  const homeData = homeQuery.data?.data;
  const isOrgUser = isOrganizationUser(homeData?.user) || isOrganizationUser(storeUser);

  useEffect(() => {
    if (homeQuery.error && isRateLimitError(homeQuery.error)) {
      rateLimitedUntilRef.current = Date.now() + getRetryAfterMs(homeQuery.error);
    } else if (homeQuery.isSuccess) {
      rateLimitedUntilRef.current = 0;
    }
  }, [homeQuery.error, homeQuery.isSuccess]);

  useFocusEffect(
    useCallback(() => {
      if (!isOnline || homeQuery.isFetching) return;
      const now = Date.now();
      if (now < rateLimitedUntilRef.current) return;
      if (now - lastFocusRefreshRef.current > 30000) {
        lastFocusRefreshRef.current = now;
        refetchHome();
        refetchProfile();
      }
    }, [isOnline, homeQuery.isFetching, refetchHome, refetchProfile]),
  );

  useEffect(() => {
    if (!isFocused || !isOnline) return;
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        const now = Date.now();
        if (homeQuery.isFetching || now < rateLimitedUntilRef.current) return;
        if (now - lastFocusRefreshRef.current > 30000) {
          lastFocusRefreshRef.current = now;
          refetchHome();
          refetchProfile();
        }
      }
    });
    return () => sub.remove();
  }, [isFocused, isOnline, homeQuery.isFetching, refetchHome, refetchProfile]);

  const hasUpcomingSession = Boolean(homeData?.upcomingSession);
  const upcomingStatus = String(homeData?.upcomingSession?.status || '').toLowerCase();
  const upcomingSearchStatus = String(
    (homeData?.upcomingSession as any)?.searchStatus || '',
  ).toLowerCase();

  useEffect(() => {
    if (!isFocused || !isOnline || !hasUpcomingSession) return;
    const isSearchingOrPending =
      upcomingSearchStatus === 'searching' || upcomingStatus === 'pending';
    const intervalMs = isSearchingOrPending ? 15000 : 60000;

    const timer = setInterval(() => {
      if (homeQuery.isFetching || Date.now() < rateLimitedUntilRef.current) {
        return;
      }
      refetchHome();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [
    isFocused,
    isOnline,
    hasUpcomingSession,
    upcomingSearchStatus,
    upcomingStatus,
    homeQuery.isFetching,
    refetchHome,
  ]);

  useEffect(() => {
    if (homeData?.user) {
      const currentUser = useAuthStore.getState().user;
      useAuthStore.getState().setUser({
        ...(currentUser || {}),
        ...homeData.user,
        city: homeData.user.city || currentUser?.city || undefined,
        name: homeData.user.name || currentUser?.name || '',
        profileImage: homeData.user.profileImage ?? currentUser?.profileImage ?? null,
        organization: homeData.user.organization || currentUser?.organization || null,
        orgCredits: homeData.user.orgCredits ?? currentUser?.orgCredits,
      });
    }
    if (typeof homeData?.walletBalance === 'number') {
      appQueryClient.setQueryData(queryKeys.wallet.balance(), {
        success: true,
        data: { balance: homeData.walletBalance },
      });
    }
    if (homeData?.profile) {
      const currentUser = useAuthStore.getState().user;
      const nextAct = homeData.profile.nextAction;
      useAuthStore.getState().setUser({
        ...(currentUser || {}),
        profileCompletion: {
          percent: homeData.profile.percent ?? 0,
          completedSteps: Math.round(((homeData.profile.percent ?? 0) / 100) * 9),
          totalSteps: 9,
          status: (homeData.profile.status as any) || 'incomplete',
          nextAction: nextAct
            ? {
              key: nextAct.key || 'emergency_contact_1',
              title: nextAct.title || 'Complete your SOS Details',
              screen: nextAct.screen || 'sos_details',
            }
            : null,
          sos: {
            status: (homeData.profile.sosStatus as any) || 'incomplete',
            contactsAdded: 0,
            maxContacts: 2,
          },
        },
      });
    }
  }, [homeData?.user, homeData?.walletBalance, homeData?.profile]);

  const defaultAddress = useAddressStore(state => {
    return (
      state.addresses.find(a => a.id === state.defaultAddressId) ||
      state.addresses.find(a => a.isDefault) ||
      state.addresses[0] ||
      null
    );
  });
  const initializeAddresses = useAddressStore(state => state.initialize);

  useEffect(() => {
    initializeAddresses();
  }, [initializeAddresses]);

  useEffect(() => {
    if (
      storeUser &&
      storeUser.onboarding &&
      storeUser.onboarding.completed === false
    ) {
      const target = getOnboardingRoute(storeUser);
      if (target !== 'Main') {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Auth',
              params: {
                screen: target.screen,
                params: target.params,
              },
            },
          ],
        });
      }
    }
  }, [storeUser, navigation]);

  const todayStr = new Date().toISOString().split('T')[0];
  const isMoodLoggedToday =
    homeData?.mood?.loggedToday === true ||
    lastLoggedDate === todayStr;

  useEffect(() => {
    if (isOnline && homeData && !homeQuery.isLoading && !isMoodLoggedToday) {
      const timer = setTimeout(() => {
        setIsMoodModalVisible(true);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isOnline, homeData, isMoodLoggedToday, homeQuery.isLoading]);

  const handleMoodLogged = (_data: MoodLogData) => {
    setLastLoggedDate(todayStr);
    setIsMoodModalVisible(false);
    homeQuery.refetch();
  };

  const handleCategorySelect = (category: CategoryItem) => {
    if (category.isMore || category.id === 'more') {
      navigation.navigate('Expert', {
        viewMode: 'welzaa',
        initialCategory: undefined,
      });
      return;
    }
    const catLabel = category.label || category.name || category.id;
    navigation.navigate('Expert', {
      viewMode: 'welzaa',
      category: catLabel,
      categoryName: catLabel,
      initialCategory: catLabel,
    });
  };

  const handleArticlePress = (article: ArticleItem | any) => {
    const articleId = article.id || article._id;
    navigation.navigate('WellnessArticleDetail', { id: articleId, article });
  };

  const handleJoinSession = (sess?: any) => {
    const s = sess || homeData?.upcomingSession;
    if (!s) return;
    navigation.navigate('JoinSession', { session: s });
  };

  const handleSessionCardPress = (sess?: any) => {
    const s = sess || homeData?.upcomingSession;
    if (!s) return;
    const sessionId = s.id || s._id;
    navigation.navigate('SessionDetails', { session: s, id: sessionId });
  };

  const handleBannerPress = (banner: BannerItem | any) => {
    if (!banner) return;
    const { actionType, actionValue } = banner;

    switch (actionType) {
      case 'none':
        break;
      case 'coupon':
        if (isOrgUser) {
          navigation.navigate('Expert', { viewMode: 'welzaa' });
        } else {
          navigation.navigate('ApplyCoupon', { prefilledCode: actionValue });
        }
        break;
      case 'screen': {
        const screenKey = (actionValue || '').toLowerCase().trim();
        switch (screenKey) {
          case 'wallet':
            navigation.navigate('Wallet');
            break;
          case 'experts':
            navigation.navigate('Expert', { viewMode: 'welzaa' });
            break;
          case 'sessions':
            navigation.navigate('Session');
            break;
          case 'refer':
            navigation.navigate('ReferAFriend');
            break;
          case 'sos':
            navigation.navigate('Sos');
            break;
          case 'mood':
            setIsMoodModalVisible(true);
            break;
          case 'journal':
            navigation.navigate('JournalEntries');
            break;
          case 'articles':
            if (homeData?.articles && homeData.articles.length > 0) {
              const firstArt = homeData.articles[0];
              navigation.navigate('WellnessArticleDetail', {
                id: firstArt.id,
                article: firstArt,
              });
            }
            break;
          case 'coupons':
            if (isOrgUser) {
              navigation.navigate('Wallet');
            } else {
              navigation.navigate('ApplyCoupon');
            }
            break;
          default:
            break;
        }
        break;
      }
      case 'url':
        if (actionValue && /^https?:\/\//i.test(actionValue)) {
          Linking.openURL(actionValue).catch(() => { });
        }
        break;
      default:
        break;
    }
  };

  const handleGetMatchedPress = (tab: 'welzaa' | 'marketplace') => {
    if (isOrgUser || tab === 'welzaa') {
      navigation.navigate('Expert', { viewMode: 'welzaa' });
    } else {
      navigation.navigate('Expert', { viewMode: 'marketplace' });
    }
  };

  const handleCtaPress = (action: string, tab: 'welzaa' | 'marketplace') => {
    if (isOrgUser) {
      navigation.navigate('Expert', { viewMode: 'welzaa' });
      return;
    }
    if (action === 'browse_experts' || tab === 'marketplace') {
      navigation.navigate('Expert', { viewMode: 'marketplace' });
    } else if (action === 'instant_match' || tab === 'welzaa') {
      navigation.navigate('Expert', { viewMode: 'welzaa' });
    } else {
      navigation.navigate('Expert', { viewMode: tab });
    }
  };

  const displayLocation =
    homeData?.user?.city ||
    defaultAddress?.city ||
    defaultAddress?.fullAddress ||
    defaultAddress?.label ||
    storeUser?.location?.city ||
    storeUser?.location?.label ||
    storeUser?.location?.village ||
    'Select Location';

  const banners = Array.isArray(homeData?.banners) ? homeData.banners : [];
  const categoriesList = Array.isArray(homeData?.categories) ? homeData.categories : [];
  const articles = Array.isArray(homeData?.articles) ? homeData.articles : [];
  const upcomingSession = homeData?.upcomingSession || null;
  const dailyQuote = homeData?.dailyQuote || null;

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topHeaderBackground}>
        <SafeAreaView edges={['top']} style={styles.topSafeArea}>
          <HomeHeader
            location={displayLocation}
            unreadCount={homeData?.unreadNotifications}
            onLocationPress={() => navigation.navigate('ManageAddress')}
            onWalletPress={() => navigation.navigate('Wallet')}
            onNotificationPress={() => navigation.navigate('Notification')}
            onSOSPress={() => navigation.navigate('Sos')}
          />
        </SafeAreaView>
      </View>

      <View style={styles.contentArea}>
        <ScrollView
          style={styles.scrollBody}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={true}
          refreshControl={
            <RefreshControl
              refreshing={isManualRefreshing}
              onRefresh={async () => {
                setIsManualRefreshing(true);
                try {
                  const connected = await checkConnection();
                  if (connected) {
                    await Promise.all([refetchHome(), refetchProfile()]);
                  }
                } finally {
                  setIsManualRefreshing(false);
                }
              }}
              colors={[theme.colors.purple]}
              tintColor={theme.colors.purple}
            />
          }
        >
          {!isOnline && !homeData && !homeQuery.isLoading ? (
            <View style={styles.offlineEmptyCard}>
              <AppText style={styles.offlineEmptyTitle}>You are offline</AppText>
              <AppText style={styles.offlineEmptySubtitle}>
                Connect to the internet to load your personalized home feed. Once loaded, your last data stays saved offline.
              </AppText>
            </View>
          ) : !homeData && homeQuery.isLoading ? (
            <View style={styles.loadingStateBox}>
              <ActivityIndicator size="large" color={theme.colors.purple} />
            </View>
          ) : !homeData && homeQuery.isError ? (
            <View style={styles.offlineEmptyCard}>
              <AppText style={styles.offlineEmptyTitle}>
                {isRateLimitError(homeQuery.error)
                  ? 'Too Many Requests'
                  : 'Unable to Load Home'}
              </AppText>
              <AppText style={styles.offlineEmptySubtitle}>
                {getErrorMessage(
                  homeQuery.error,
                  'Unable to load your home feed right now. Please try again shortly.',
                )}
              </AppText>
              <TouchableOpacity
                style={styles.retryBtn}
                activeOpacity={0.85}
                onPress={() => {
                  rateLimitedUntilRef.current = 0;
                  lastFocusRefreshRef.current = Date.now();
                  refetchHome();
                  refetchProfile();
                }}
              >
                <AppText style={styles.retryBtnText}>Retry</AppText>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {Boolean(homeData) && !isMoodLoggedToday && !isToggleDismissed && (
                <MoodToggleBar
                  onPress={() => setIsMoodModalVisible(true)}
                  onClose={() => setIsToggleDismissed(true)}
                />
              )}

              {Array.isArray(homeData?.expertCards) && homeData.expertCards.length > 0 && (
                <ExpertTabSelector
                  expertCards={homeData.expertCards}
                  welzaaExpert={homeData?.welzaaExpert}
                  upcomingSession={upcomingSession}
                  isOrgUser={isOrgUser}
                  onGetMatchedPress={handleGetMatchedPress}
                  onCtaPress={handleCtaPress}
                />
              )}
            </>
          )}

          <View style={styles.bodyContent}>
            {upcomingSession && (
              <UpcomingSessionCard
                session={upcomingSession}
                onJoinPress={handleJoinSession}
                onCardPress={handleSessionCardPress}
              />
            )}

            {categoriesList.length > 0 && (
              <ExploreCategoriesGrid
                categories={categoriesList}
                isLoading={homeQuery.isLoading && categoriesList.length === 0}
                onSelectCategory={handleCategorySelect}
              />
            )}

            {banners.length > 0 && (
              <HomeBannerCarousel
                banners={banners as BannerItem[]}
                onBannerPress={handleBannerPress}
              />
            )}

            {articles.length > 0 && (
              <ArticlesSection
                articles={articles as ArticleItem[]}
                isLoading={homeQuery.isLoading && articles.length === 0}
                onArticlePress={handleArticlePress}
              />
            )}

            {dailyQuote && Boolean(dailyQuote.text) && (
              <DailyQuoteCard
                quote={dailyQuote.text}
                author={dailyQuote.author}
              />
            )}
          </View>
        </ScrollView>
      </View>

      <MoodCheckInModal
        visible={isMoodModalVisible}
        onClose={() => setIsMoodModalVisible(false)}
        onMoodLogged={handleMoodLogged}
      />
    </View>
  );
};
