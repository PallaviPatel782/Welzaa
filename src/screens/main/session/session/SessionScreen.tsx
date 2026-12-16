import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  AppState,
  AppStateStatus,
} from 'react-native';
import { useNavigation, useFocusEffect, useIsFocused } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppText, AppHeader } from '../../../../components/common';
import { SessionCard } from '../../../../components/session';
import { theme } from '../../../../config/theme';
import { SessionTab, SessionData } from '../../../../types';
import { useSessionListQuery } from '../../../../hooks';
import { useNetworkStore } from '../../../../store/useNetworkStore';
import { styles } from './styles';

interface SessionScreenProps {
  onBack?: () => void;
}

const mapBookingToSession = (item: any, fallbackTab: SessionTab): SessionData => {
  const expertName =
    item.expert?.name ||
    item.expert?.displayName ||
    item.doctorName ||
    'Expert';
  const specialty =
    item.expert?.professionalTitle ||
    item.expert?.speciality ||
    item.specialty ||
    item.category ||
    '';
  const dateStr = item.date || item.dateTime || '';
  const timeStr = item.startTime
    ? (item.endTime ? `${item.startTime} - ${item.endTime}` : item.startTime)
    : item.time || (item.bookingType === 'instant' || item.sessionType === 'instant' ? 'Immediate' : '');
  const durationStr =
    typeof item.durationMinutes === 'number'
      ? `${item.durationMinutes} min`
      : typeof item.duration === 'number'
        ? `${item.duration} min`
        : item.duration || '';
  const rawAmount =
    typeof item.amount === 'object' && item.amount !== null
      ? (item.amount.finalAmount ?? item.amount.paid ?? item.amount.original)
      : item.amount ?? item.price;
  const isOrgCreditSession =
    item.paymentMethod === 'org_credits' ||
    Boolean((item as any).isOrgCreditBooking) ||
    Number((item as any).creditsUsed ?? (item as any).creditUsed ?? 0) > 0;
  const priceStr = isOrgCreditSession
    ? `${Number((item as any).creditsUsed ?? (item as any).creditUsed ?? 1)} Credit`
    : rawAmount !== undefined && rawAmount !== null
      ? (String(rawAmount).startsWith('₹') ? String(rawAmount) : `₹${rawAmount}`)
      : '';

  const cancellation = item.cancellation;
  let cancelledDate = item.cancelledDate;
  if (!cancelledDate && cancellation?.at) {
    try {
      const d = new Date(cancellation.at);
      cancelledDate = isNaN(d.getTime())
        ? String(cancellation.at)
        : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      cancelledDate = String(cancellation.at);
    }
  }
  const cancelReason = item.cancelReason || cancellation?.reason;
  const cancelReasonSubtext =
    item.cancelReasonSubtext ||
    cancellation?.additionalNote ||
    (cancellation?.by === 'system' ? 'No expert accepted in time' : undefined);

  const realId = item.id || item._id || item.bookingId || '';
  const code =
    item.bookingCode ||
    (item as any).code ||
    (item as any).booking_code ||
    (item.bookingId && !/^[0-9a-fA-F]{24}$/.test(item.bookingId) ? item.bookingId : '') ||
    `WZ${String(realId).slice(-4).toUpperCase()}`;

  return {
    ...item,
    id: realId,
    _id: realId,
    sessionId: realId,
    bookingId: code,
    bookingCode: code,
    doctorName: expertName,
    specialty: specialty.toUpperCase(),
    date: dateStr,
    time: timeStr,
    sessionType:
      item.bookingType === 'instant' || item.sessionType === 'instant'
        ? 'Instant Session'
        : item.channel === 'video'
          ? 'Video Consultation'
          : item.channel === 'audio'
            ? 'Audio Consultation'
            : item.channel === 'chat'
              ? 'Chat Consultation'
              : 'Online Session',
    price: priceStr,
    duration: durationStr,
    amountPaid: priceStr,
    status: (item.status || fallbackTab).toLowerCase() as any,
    statusLabel: item.statusLabel,
    missed: item.missed,
    missedMessage: item.missed?.message || item.missedMessage,
    isInstant: item.bookingType === 'instant' || item.sessionType === 'instant',
    summary: item.expertSummary || item.summary,
    goals: item.goals,
    cancelledDate,
    cancelReason,
    cancelReasonSubtext,
    additionalNote: item.additionalNote,
    profileImage: item.expert?.profileImage || item.profileImage || null,
    canJoin: item.canJoin,
    canCancel: item.canCancel,
    canReschedule: item.canReschedule,
    canReview: item.canReview,
    joinMessage: item.joinMessage,
    cancelMessage: item.cancelMessage,
    rescheduleMessage: item.rescheduleMessage,
    refundIfCancelledNow: item.refundIfCancelledNow,
    review: item.review,
    cancellation: item.cancellation,
    amount: item.amount,
    bookingType: item.bookingType,
    expert: item.expert,
  };
};

export const SessionScreen: React.FC<SessionScreenProps> = ({ onBack }) => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const isOnline = useNetworkStore(state => state.isOnline);
  const checkConnection = useNetworkStore(state => state.checkConnection);
  const [activeTab, setActiveTab] = useState<SessionTab>('upcoming');
  const [isManualRefreshing, setIsManualRefreshing] = useState<boolean>(false);
  const lastFocusRefreshRef = useRef<number>(Date.now());
  const rateLimitedUntilRef = useRef<number>(0);

  const {
    data: listResponse,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useSessionListQuery(activeTab);

  useEffect(() => {
    const status = (error as any)?.statusCode || (error as any)?.response?.status;
    if (status === 429) {
      const retrySec = Number((error as any)?.rawResponse?.retryAfter ?? 60);
      rateLimitedUntilRef.current =
        Date.now() + Math.max(15, isNaN(retrySec) ? 60 : retrySec) * 1000;
    } else if (listResponse) {
      rateLimitedUntilRef.current = 0;
    }
  }, [error, listResponse]);

  useFocusEffect(
    useCallback(() => {
      if (!isOnline || isFetching) return;
      const now = Date.now();
      if (now < rateLimitedUntilRef.current) return;
      if (now - lastFocusRefreshRef.current > 20000) {
        lastFocusRefreshRef.current = now;
        refetch();
      }
    }, [isOnline, isFetching, refetch]),
  );

  useEffect(() => {
    if (!isFocused || !isOnline) return;
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        const now = Date.now();
        if (isFetching || now < rateLimitedUntilRef.current) return;
        if (now - lastFocusRefreshRef.current > 20000) {
          lastFocusRefreshRef.current = now;
          refetch();
        }
      }
    });
    return () => sub.remove();
  }, [isFocused, isOnline, isFetching, refetch]);

  const apiBookings = useMemo(() => {
    const raw = listResponse?.data;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray((raw as any)?.data)) return (raw as any).data;
    if (Array.isArray(raw?.bookings)) return raw.bookings;
    if (Array.isArray(raw?.items)) return raw.items;
    if (Array.isArray(raw?.sessions)) return raw.sessions;
    return null;
  }, [listResponse]);

  const currentSessions: SessionData[] = useMemo(() => {
    if (!apiBookings) return [];
    return apiBookings.map((item: any) => mapBookingToSession(item, activeTab));
  }, [apiBookings, activeTab]);

  const hasPendingUpcoming = useMemo(
    () =>
      currentSessions.some(
        (s: any) =>
          String(s.searchStatus || '').toLowerCase() === 'searching' ||
          String(s.status || '').toLowerCase() === 'pending',
      ),
    [currentSessions],
  );

  useEffect(() => {
    if (!isFocused || !isOnline || activeTab !== 'upcoming' || currentSessions.length === 0) {
      return;
    }
    const intervalMs = hasPendingUpcoming ? 15000 : 45000;
    const timer = setInterval(() => {
      if (isFetching || Date.now() < rateLimitedUntilRef.current) {
        return;
      }
      refetch();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [
    isFocused,
    isOnline,
    activeTab,
    currentSessions.length,
    hasPendingUpcoming,
    isFetching,
    refetch,
  ]);

  const handleSessionPress = (session: SessionData) => {
    navigation.navigate('SessionDetails', { session });
  };

  return (
    <ScreenWrapper backgroundColor={theme.colors.bgLight} edges={['top', 'left', 'right']}>
      <AppHeader
        title="Session"
        onBackPress={onBack}
        backgroundColor={theme.colors.bgLight}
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
                const connected = await checkConnection();
                if (connected) {
                  await refetch();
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
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'upcoming' && styles.activeTabButton]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('upcoming')}
          >
            <AppText style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
              Upcoming
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'completed' && styles.activeTabButton]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('completed')}
          >
            <AppText style={[styles.tabText, activeTab === 'completed' && styles.activeTabText]}>
              Completed
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'cancelled' && styles.activeTabButton]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('cancelled')}
          >
            <AppText style={[styles.tabText, activeTab === 'cancelled' && styles.activeTabText]}>
              Cancelled
            </AppText>
          </TouchableOpacity>
        </View>

        <AppText style={styles.sectionTitle}>
          {activeTab === 'upcoming'
            ? 'Upcoming Session'
            : activeTab === 'completed'
              ? 'Completed Session'
              : 'Cancelled Session'}
        </AppText>

        {isLoading && currentSessions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color={theme.colors.purple} />
          </View>
        ) : currentSessions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AppText style={styles.emptyText}>
              No {activeTab} sessions found.
            </AppText>
          </View>
        ) : (
          currentSessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onPress={handleSessionPress}
            />
          ))
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};
