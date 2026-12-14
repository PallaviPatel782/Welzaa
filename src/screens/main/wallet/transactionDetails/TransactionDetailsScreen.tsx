import React, { useState } from 'react';
import { View, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText, BottomWave, AppButton } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { styles } from './styles';
import { useWalletTransactionDetailQuery } from '../../../../hooks';
import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import VideoIconSvg from '../../../../assets/icons/videoIcon.svg';
import BanknoteIconSvg from '../../../../assets/icons/banknoteIcon.svg';
import DocumentIconSvg from '../../../../assets/icons/documentIcon.svg';
import TicketJournalIconSvg from '../../../../assets/icons/ticketJournalIcon.svg';

const CATEGORY_TITLES: Record<string, string> = {
  topup: 'Wallet Top-up',
  booking_payment: 'Booking Payment',
  refund: 'Refund Credited',
  referral_reward: 'Referral Reward',
  admin_credit: 'Admin Credit',
  admin_debit: 'Admin Debit',
  account_closure: 'Account Closure',
};

const formatDateTime = (isoString?: string) => {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const datePart = d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const timePart = d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${datePart}, ${timePart}`;
  } catch {
    return isoString;
  }
};

export const TransactionDetailsScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const txParam = route.params?.transaction;
  const transactionId = route.params?.transactionId || txParam?.id;

  const {
    data: queryResponse,
    isLoading,
    isError,
    refetch,
  } = useWalletTransactionDetailQuery(transactionId);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const apiDetail = queryResponse?.data;
  const tx = apiDetail || txParam;

  if (isLoading && !tx) {
    return (
      <ScreenWrapper
        backgroundColor={theme.colors.white}
        edges={['top', 'left', 'right']}
        renderBackground={() => <BottomWave />}
      >
        <AppHeader title="Transaction Details" backgroundColor={theme.colors.white} onBackPress={() => navigation.goBack()} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.purple} />
          <AppText style={styles.emptyText}>Loading transaction details...</AppText>
        </View>
      </ScreenWrapper>
    );
  }

  if (!tx || isError && !apiDetail && !txParam) {
    return (
      <ScreenWrapper
        backgroundColor={theme.colors.white}
        edges={['top', 'left', 'right']}
        renderBackground={() => <BottomWave />}
      >
        <AppHeader title="Transaction Details" backgroundColor={theme.colors.white} onBackPress={() => navigation.goBack()} />
        <View style={styles.centerContainer}>
          <DocumentIconSvg width={48} height={48} color={theme.colors.gray} />
          <AppText style={[styles.emptyText, styles.emptyTextMargin]}>
            Transaction details not found or could not be loaded.
          </AppText>
          <AppButton
            title="Go Back"
            onPress={() => navigation.goBack()}
            style={styles.goBackButton}
          />
        </View>
      </ScreenWrapper>
    );
  }

  const isCredit = tx.type === 'credit' || tx.isPositive === true;
  const categoryKey = tx.category || 'topup';
  const categoryLabel = CATEGORY_TITLES[categoryKey] || tx.title || 'Transaction';
  const description = tx.description || tx.subtitle || categoryLabel;
  const formattedDate = formatDateTime(tx.createdAt) || (tx.date ? `${tx.date}${tx.time ? `, ${tx.time}` : ''}` : '');
  const amountNumber = typeof tx.amount === 'number' ? tx.amount : parseFloat(String(tx.amount).replace(/[^0-9.]/g, '')) || 0;
  const reference = (tx as any).bookingCode || tx.reference || tx.bookingId || tx.id;

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right']}
      renderBackground={() => <BottomWave />}
    >
      <AppHeader
        title="Transaction Details"
        backgroundColor={theme.colors.white}
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefreshing}
            onRefresh={async () => {
              setIsManualRefreshing(true);
              try {
                await refetch();
              } finally {
                setIsManualRefreshing(false);
              }
            }}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <View style={styles.detailCard}>
          <View style={styles.detailProfileRow}>
            <View style={styles.detailProfileLeft}>
              <View style={styles.detailAvatarImageContainer}>
                <View
                  style={[
                    styles.avatarIconBox,
                    isCredit ? styles.creditAvatarBg : styles.debitAvatarBg,
                  ]}
                >
                  <BanknoteIconSvg
                    width={28}
                    height={28}
                    color={isCredit ? theme.colors.forestGreen : theme.colors.burntOrange}
                  />
                </View>
              </View>

              <View style={styles.transactionDetailsCol}>
                <AppText style={styles.detailTitle}>{categoryLabel}</AppText>
                <AppText style={styles.detailSubtitle} numberOfLines={2}>
                  {description}
                </AppText>
              </View>
            </View>

            <View style={styles.statusBadgeGreen}>
              <AppText style={styles.statusBadgeTextGreen}>Successful</AppText>
            </View>
          </View>

          <View style={styles.divider} />

          {Boolean(formattedDate) && (
            <View style={styles.detailRow}>
              <View style={styles.detailRowLeft}>
                <CalendarIconSvg width={16} height={16} color={theme.colors.dark} />
                <AppText style={styles.detailRowLabel}>Date & Time</AppText>
              </View>
              <AppText style={styles.detailRowValue}>{formattedDate}</AppText>
            </View>
          )}

          <View style={styles.detailRow}>
            <View style={styles.detailRowLeft}>
              <BanknoteIconSvg width={16} height={16} color={theme.colors.dark} />
              <AppText style={styles.detailRowLabel}>Amount</AppText>
            </View>
            <AppText
              style={[
                styles.detailRowValue,
                isCredit ? styles.amountCredit : styles.amountDebit,
              ]}
            >
              {isCredit ? `+₹${amountNumber}` : `-₹${amountNumber}`}
            </AppText>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailRowLeft}>
              <DocumentIconSvg width={16} height={16} color={theme.colors.dark} />
              <AppText style={styles.detailRowLabel}>Type</AppText>
            </View>
            <AppText style={styles.detailRowValue}>
              {isCredit ? 'Credit (Deposit)' : 'Debit (Deduction)'}
            </AppText>
          </View>

          {tx.balanceAfter !== undefined && tx.balanceAfter !== null && (
            <View style={styles.detailRow}>
              <View style={styles.detailRowLeft}>
                <BanknoteIconSvg width={16} height={16} color={theme.colors.dark} />
                <AppText style={styles.detailRowLabel}>Balance After</AppText>
              </View>
              <AppText style={styles.detailRowValue}>₹{tx.balanceAfter}</AppText>
            </View>
          )}

          {Boolean(reference) && (
            <View style={[styles.detailRow, styles.referenceRow]}>
              <View style={styles.detailRowLeft}>
                <TicketJournalIconSvg width={16} height={16} color={theme.colors.dark} />
                <AppText style={styles.detailRowLabel}>Reference / ID</AppText>
              </View>
              <View style={styles.referenceValueContainer}>
                <AppText
                  style={styles.referenceValue}
                  numberOfLines={2}
                  ellipsizeMode="middle"
                  selectable
                >
                  {reference}
                </AppText>
              </View>
            </View>
          )}

          {Boolean(tx.duration) && (
            <View style={styles.detailRow}>
              <View style={styles.detailRowLeft}>
                <ClockIconSvg width={16} height={16} color={theme.colors.dark} />
                <AppText style={styles.detailRowLabel}>Duration</AppText>
              </View>
              <AppText style={styles.detailRowValue}>{tx.duration}</AppText>
            </View>
          )}

          {Boolean(tx.mode) && (
            <View style={styles.detailRow}>
              <View style={styles.detailRowLeft}>
                <VideoIconSvg width={16} height={16} color={theme.colors.dark} />
                <AppText style={styles.detailRowLabel}>Mode</AppText>
              </View>
              <AppText style={styles.detailRowValue}>{tx.mode}</AppText>
            </View>
          )}

          <View style={styles.detailInfoCalloutBox}>
            <DocumentIconSvg width={18} height={18} color={theme.colors.darkText} />
            <AppText style={styles.infoCalloutText}>
              {isCredit
                ? 'Amount has been successfully credited to your Welzaa wallet.'
                : 'Amount has been deducted from your Welzaa wallet/payment method.'}
            </AppText>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};
