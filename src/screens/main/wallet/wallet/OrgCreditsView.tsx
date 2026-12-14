import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText, BottomWave } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { styles } from './styles';
import {
  useOrgCreditsQuery,
  useOrgConsultationsInfiniteQuery,
} from '../../../../hooks';
import {
  OrgConsultationItem,
  OrgConsultationStatusFilter,
} from '../../../../types/api/orgCreditTypes';
import useAuthStore from '../../../../store/useAuthStore';
import { useNetworkStore } from '../../../../store/useNetworkStore';
import { getRemainingOrgCredits } from '../../../../utils/orgHelper';
import WalletBannerSvg from '../../../../assets/images/walletbanner.svg';
import WalletIconSvg from '../../../../assets/icons/wallet.svg';
import ArrowUpRightSvg from '../../../../assets/icons/arrowUpRight.svg';

interface ConsultationGroup {
  dateLabel: string;
  items: OrgConsultationItem[];
}

const STATUS_TABS: Array<{ key: OrgConsultationStatusFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const formatDateGroupHeader = (isoDate?: string): string => {
  if (!isoDate) return 'Recent';
  const date = new Date(isoDate);
  if (isNaN(date.getTime())) return 'Recent';

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const formattedDate = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  if (date.toDateString() === today.toDateString()) {
    return `Today, ${formattedDate}`;
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday, ${formattedDate}`;
  }
  return formattedDate;
};

const formatConsultationTimestamp = (item: OrgConsultationItem): string => {
  const iso = item.scheduledAt || item.date || item.createdAt;
  if (!iso) return '';
  const date = new Date(iso);
  if (isNaN(date.getTime())) {
    return [item.date, item.startTime].filter(Boolean).join(', ');
  }
  const datePart = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart =
    item.startTime ||
    date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  return `${datePart}, ${timePart}`;
};

export const OrgCreditsView: React.FC = () => {
  const navigation = useNavigation<any>();
  const storeUser = useAuthStore((s) => s.user);
  const isOnline = useNetworkStore((s) => s.isOnline);
  const checkConnection = useNetworkStore((s) => s.checkConnection);

  const [statusFilter, setStatusFilter] = useState<OrgConsultationStatusFilter>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const orgCreditsQuery = useOrgCreditsQuery(true);
  const consultationsQuery = useOrgConsultationsInfiniteQuery(statusFilter, 10, true);

  const { refetch: refetchOrgCredits } = orgCreditsQuery;
  const { refetch: refetchConsultations } = consultationsQuery;

  useFocusEffect(
    useCallback(() => {
      if (!isOnline) return;
      refetchOrgCredits();
      refetchConsultations();
    }, [isOnline, refetchOrgCredits, refetchConsultations]),
  );

  const orgCreditData = orgCreditsQuery.data?.data;

  const remainingCredits = useMemo(() => {
    return getRemainingOrgCredits(orgCreditData, storeUser) ?? 0;
  }, [orgCreditData, storeUser]);

  const poolStatus = String(
    orgCreditData?.poolStatus || orgCreditData?.organization?.poolStatus || '',
  ).toLowerCase();

  const isLowCredit = useMemo(() => {
    if (typeof orgCreditData?.isLowCredit === 'boolean') {
      return orgCreditData.isLowCredit || remainingCredits <= 0;
    }
    if (poolStatus === 'low' || poolStatus === 'exhausted' || poolStatus === 'inactive') {
      return true;
    }
    const threshold = Number(orgCreditData?.lowCreditThreshold ?? 4);
    return remainingCredits <= threshold;
  }, [orgCreditData?.isLowCredit, orgCreditData?.lowCreditThreshold, poolStatus, remainingCredits]);

  const allConsultations = useMemo<OrgConsultationItem[]>(() => {
    const pages = consultationsQuery.data?.pages || [];
    const items: OrgConsultationItem[] = [];
    pages.forEach((page) => {
      if (page?.data?.consultations) {
        items.push(...page.data.consultations);
      }
    });
    return items;
  }, [consultationsQuery.data?.pages]);

  const groupedConsultations = useMemo<ConsultationGroup[]>(() => {
    const groups: Record<string, OrgConsultationItem[]> = {};
    const orderedKeys: string[] = [];

    allConsultations.forEach((item) => {
      const rawDate = item.scheduledAt || item.date || item.createdAt;
      const dateHeader = formatDateGroupHeader(rawDate);
      if (!groups[dateHeader]) {
        groups[dateHeader] = [];
        orderedKeys.push(dateHeader);
      }
      groups[dateHeader].push(item);
    });

    return orderedKeys.map((key) => ({
      dateLabel: key,
      items: groups[key],
    }));
  }, [allConsultations]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await checkConnection();
      await Promise.all([refetchOrgCredits(), refetchConsultations()]);
    } finally {
      setIsRefreshing(false);
    }
  }, [checkConnection, refetchOrgCredits, refetchConsultations]);

  const handleLoadMore = useCallback(() => {
    if (consultationsQuery.hasNextPage && !consultationsQuery.isFetchingNextPage) {
      consultationsQuery.fetchNextPage();
    }
  }, [consultationsQuery]);

  const handleConsultationPress = useCallback(
    (item: OrgConsultationItem) => {
      const targetId = item.bookingId || item.id || item._id;
      if (targetId) {
        navigation.navigate('SessionDetails', { id: targetId });
      }
    },
    [navigation],
  );

  const renderConsultationRow = (item: OrgConsultationItem, index: number) => {
    const title =
      item.categoryName || item.title || item.category || 'Counseling Session';
    const expertName =
      item.expert?.name ||
      item.expert?.displayName ||
      item.expertName ||
      item.doctorName ||
      'Welzaa Expert';
    const creditsUsed = Number(item.creditsUsed ?? item.creditUsed ?? 1);
    const normalizedStatus = String(item.status || '').toLowerCase();
    const isCancelled = normalizedStatus === 'cancelled';

    return (
      <View key={item.id || item._id || item.bookingId || `${index}`}>
        {index > 0 && <View style={styles.divider} />}
        <TouchableOpacity
          style={styles.transactionItem}
          activeOpacity={0.75}
          onPress={() => handleConsultationPress(item)}
        >
          <View style={styles.transactionItemLeft}>
            <View style={styles.transactionIconBox}>
              <ArrowUpRightSvg width={18} height={18} color={theme.colors.white} />
            </View>

            <View style={styles.transactionDetailsCol}>
              <AppText style={styles.transactionTitle} numberOfLines={1}>
                {title}
              </AppText>
              <AppText style={styles.transactionSubtitle} numberOfLines={1}>
                {expertName}
              </AppText>
              <AppText style={styles.transactionDate} numberOfLines={1}>
                {formatConsultationTimestamp(item)}
              </AppText>
            </View>
          </View>

          <AppText style={isCancelled ? styles.creditRefundedText : styles.creditUsedText}>
            {isCancelled ? 'Cancelled' : `${creditsUsed} Credit Used`}
          </AppText>
        </TouchableOpacity>
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <View style={styles.orgBannerContainer}>
        <WalletBannerSvg
          style={styles.bannerSvgBackground}
          preserveAspectRatio="xMaxYMid slice"
          width="100%"
          height="100%"
        />

        <View style={styles.orgBannerContent}>
          <View style={styles.bannerTopRow}>
            <View style={styles.walletIconCircle}>
              <WalletIconSvg width={24} height={24} color={theme.colors.greenIcon} />
            </View>
            <View style={styles.orgBannerTextCol}>
              <AppText style={styles.bannerLabel} numberOfLines={1}>
                {orgCreditData?.organization?.name || orgCreditData?.organizationName
                  ? `${orgCreditData?.organization?.name || orgCreditData?.organizationName} • Credit Balance`
                  : 'Credit Balance'}
              </AppText>
              <AppText style={styles.bannerBalance}>
                {orgCreditsQuery.isLoading ? '...' : `${remainingCredits} Credit`}
              </AppText>
            </View>
          </View>
        </View>
      </View>

      {isLowCredit && !orgCreditsQuery.isLoading && (
        <TouchableOpacity
          style={styles.lowCreditBanner}
          activeOpacity={remainingCredits > 0 ? 0.85 : 1}
          onPress={() => {
            if (remainingCredits > 0) {
              navigation.navigate('Main', {
                screen: 'Expert',
                params: { viewMode: 'welzaa' },
              });
            }
          }}
        >
          <AppText style={styles.lowCreditBannerText}>
            {remainingCredits <= 0
              ? 'You have no credits left in your organization pool.'
              : 'You have low credits. Redeem Now!!'}
          </AppText>
        </TouchableOpacity>
      )}

      <View style={styles.orgFilterRow}>
        {STATUS_TABS.map((tab) => {
          const isActive = statusFilter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.orgFilterPill, isActive && styles.filterPillActive]}
              onPress={() => setStatusFilter(tab.key)}
            >
              <AppText style={[styles.orgFilterPillText, isActive && styles.filterPillTextActive]}>
                {tab.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderFooter = () => {
    if (!consultationsQuery.isFetchingNextPage) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={theme.colors.purple} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (consultationsQuery.isLoading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.purple} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <AppText style={styles.emptyTitle}>No Consultations Yet</AppText>
        <AppText style={styles.emptySubtitle}>
          Sessions booked with your organization credits will appear here.
        </AppText>
      </View>
    );
  };

  return (
    <ScreenWrapper edges={['top']} backgroundColor={theme.colors.white}>
      <AppHeader
        title="Wallet"
        onBackPress={() => navigation.goBack()}
        backgroundColor={theme.colors.white}
        borderBottomColor={theme.colors.borderLight}
      />

      <FlatList
        data={groupedConsultations}
        keyExtractor={(group) => group.dateLabel}
        renderItem={({ item: group }) => (
          <View>
            <AppText style={styles.dateGroupHeader}>{group.dateLabel}</AppText>
            <View style={styles.transactionCardGroup}>
              {group.items.map((consultation, idx) =>
                renderConsultationRow(consultation, idx),
              )}
            </View>
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      />

      <BottomWave />
    </ScreenWrapper>
  );
};
