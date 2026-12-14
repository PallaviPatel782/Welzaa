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
  useWalletBalanceQuery,
  useWalletConfigQuery,
  useWalletTransactionsQuery,
} from '../../../../hooks';
import { WalletTransactionItem } from '../../../../types/api/walletTypes';

import WalletBannerSvg from '../../../../assets/images/walletbanner.svg';
import WalletIconSvg from '../../../../assets/icons/wallet.svg';
import DocumentIconSvg from '../../../../assets/icons/documentIcon.svg';
import ArrowDownLeftSvg from '../../../../assets/icons/arrowDownLeft.svg';
import ArrowUpRightSvg from '../../../../assets/icons/arrowUpRight.svg';
import useAuthStore from '../../../../store/useAuthStore';
import { isOrganizationUser } from '../../../../utils/orgHelper';
import { OrgCreditsView } from './OrgCreditsView';

const NormalWalletView: React.FC = () => {
  const navigation = useNavigation<any>();
  const [activeFilter, setActiveFilter] = useState<'all' | 'refunds' | 'wallet'>('all');

  const {
    data: walletResponse,
    isLoading: isWalletLoading,
    refetch: refetchWallet,
  } = useWalletBalanceQuery();

  const { data: configResponse } = useWalletConfigQuery();

  const {
    data: transactionsData,
    isLoading: isTransactionsLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch: refetchTransactions,
  } = useWalletTransactionsQuery(activeFilter);

  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refetchWallet();
      refetchTransactions();
    }, [refetchWallet, refetchTransactions]),
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchWallet(), refetchTransactions()]);
    setIsRefreshing(false);
  };

  const balance = walletResponse?.data?.balance ?? 0;
  const currencySymbol = walletResponse?.data?.currency === 'INR' || !walletResponse?.data?.currency ? '₹' : walletResponse.data.currency;
  const paymentsEnabled = configResponse?.data?.paymentsEnabled ?? true;

  const allTransactions: WalletTransactionItem[] = useMemo(() => {
    if (!transactionsData?.pages) {
      return walletResponse?.data?.recentTransactions || [];
    }
    const list: WalletTransactionItem[] = [];
    transactionsData.pages.forEach((page) => {
      if (page.data?.transactions) {
        list.push(...page.data.transactions);
      }
    });
    return list;
  }, [transactionsData, walletResponse?.data?.recentTransactions]);

  const formatTxDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return dateStr;
    }
  };

  const formatCategoryTitle = (category: string) => {
    switch (category) {
      case 'topup':
        return 'Wallet Topup';
      case 'booking_payment':
        return 'Session Booking';
      case 'refund':
        return 'Booking Refund';
      case 'referral_reward':
        return 'Referral Bonus';
      case 'admin_credit':
        return 'Wallet Credit';
      case 'admin_debit':
        return 'Wallet Debit';
      case 'account_closure':
        return 'Account Closure';
      default:
        return category
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
    }
  };

  const renderTransactionItem = ({ item, index }: { item: WalletTransactionItem; index: number }) => {
    const isCredit = item.type === 'credit';
    const amountPrefix = isCredit ? '+' : '−';
    const formattedAmount = `${amountPrefix}${currencySymbol}${Number(item.amount).toLocaleString('en-IN')}`;

    return (
      <View key={item.id || item._id || String(index)}>
        {index > 0 && <View style={styles.divider} />}
        <TouchableOpacity
          style={styles.transactionItem}
          activeOpacity={0.7}
          onPress={() =>
            navigation.navigate('TransactionDetails', {
              transactionId: item.id || item._id,
              transaction: {
                id: item.id || item._id,
                title: item.description || formatCategoryTitle(item.category),
                subtitle: formatCategoryTitle(item.category),
                date: formatTxDate(item.createdAt),
                amount: formattedAmount,
                type: item.type,
                isPositive: isCredit,
                category: item.category,
                reference: item.reference,
                balanceAfter: item.balanceAfter,
              },
            })
          }
        >
          <View style={styles.transactionItemLeft}>
            <View
              style={[
                styles.transactionIconBox,
                isCredit ? styles.transactionIconBoxCredit : styles.transactionIconBoxDebit,
              ]}
            >
              {isCredit ? (
                <ArrowDownLeftSvg width={18} height={18} color={theme.colors.greenIcon} />
              ) : (
                <ArrowUpRightSvg width={18} height={18} color={theme.colors.red} />
              )}
            </View>

            <View style={styles.transactionDetailsCol}>
              <AppText style={styles.transactionTitle} numberOfLines={1}>
                {item.description || formatCategoryTitle(item.category)}
              </AppText>
              <AppText style={styles.transactionSubtitle}>
                {formatCategoryTitle(item.category)}
              </AppText>
              <AppText style={styles.transactionDate}>
                {formatTxDate(item.createdAt)}
              </AppText>
            </View>
          </View>

          <AppText style={isCredit ? styles.transactionAmountGreen : styles.transactionAmountRed}>
            {formattedAmount}
          </AppText>
        </TouchableOpacity>
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <View style={styles.bannerContainer}>
        <WalletBannerSvg
          style={styles.bannerSvgBackground}
          width="100%"
          height="100%"
          preserveAspectRatio="none"
        />

        <View style={styles.bannerContent}>
          <View style={styles.bannerTopRow}>
            <View style={styles.walletIconCircle}>
              <WalletIconSvg width={22} height={22} color={theme.colors.greenIcon} />
            </View>

            <View>
              <AppText style={styles.bannerLabel}>Wallet Balance</AppText>
              <AppText style={styles.bannerBalance}>
                {isWalletLoading ? '...' : `${currencySymbol}${Number(balance).toLocaleString('en-IN')}`}
              </AppText>
            </View>
          </View>

          <View style={styles.bannerActionsRow}>
            <TouchableOpacity
              style={[
                styles.addMoneyBannerButton,
                !paymentsEnabled && styles.addMoneyBannerButtonDisabled,
              ]}
              activeOpacity={0.85}
              onPress={() => {
                if (paymentsEnabled) {
                  navigation.navigate('AddMoney');
                }
              }}
              disabled={!paymentsEnabled}
            >
              <AppText style={styles.addMoneyBannerButtonText}>
                {paymentsEnabled ? 'Add Money' : 'Topup Disabled'}
              </AppText>
            </TouchableOpacity>

          </View>
        </View>
      </View>

      <View style={styles.infoCalloutBox}>
        <DocumentIconSvg width={18} height={18} color={theme.colors.greenIcon} />
        <AppText style={styles.infoCalloutText}>
          Wallet balance can be used for eligible bookings and refunds.
        </AppText>
      </View>

      <AppText style={styles.sectionTitle}>Recent Activity</AppText>

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'all' && styles.filterPillActive]}
          onPress={() => setActiveFilter('all')}
        >
          <AppText
            style={[
              styles.filterPillText,
              activeFilter === 'all' && styles.filterPillTextActive,
            ]}
          >
            All
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'refunds' && styles.filterPillActive]}
          onPress={() => setActiveFilter('refunds')}
        >
          <AppText
            style={[
              styles.filterPillText,
              activeFilter === 'refunds' && styles.filterPillTextActive,
            ]}
          >
            Refunds
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'wallet' && styles.filterPillActive]}
          onPress={() => setActiveFilter('wallet')}
        >
          <AppText
            style={[
              styles.filterPillText,
              activeFilter === 'wallet' && styles.filterPillTextActive,
            ]}
          >
            Wallet
          </AppText>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={theme.colors.purple} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isTransactionsLoading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.purple} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <AppText style={styles.emptyTitle}>No Transactions Yet</AppText>
        <AppText style={styles.emptySubtitle}>
          {activeFilter === 'refunds'
            ? 'You have not received any refunds yet.'
            : activeFilter === 'wallet'
              ? 'No wallet topups or adjustments recorded yet.'
              : 'Your wallet transactions and activity will appear here.'}
        </AppText>
      </View>
    );
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right']}
      renderBackground={() => <BottomWave />}
    >
      <AppHeader title="Wallet" backgroundColor={theme.colors.white} />

      <FlatList
        data={allTransactions}
        keyExtractor={(item, index) => item.id || item._id || String(index)}
        ListHeaderComponent={renderHeader}
        renderItem={({ item, index }) => (
          <View style={styles.transactionCardGroup}>
            {renderTransactionItem({ item, index })}
          </View>
        )}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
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
    </ScreenWrapper>
  );
};

export const WalletScreen: React.FC = () => {
  const storeUser = useAuthStore((s) => s.user);
  if (isOrganizationUser(storeUser)) {
    return <OrgCreditsView />;
  }
  return <NormalWalletView />;
};
