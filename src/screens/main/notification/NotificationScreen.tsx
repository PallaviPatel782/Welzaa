import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../../../components/layout';
import { BottomWave, AppHeader, AppText } from '../../../components/common';
import { theme } from '../../../config/theme';
import { styles } from './styles';
import {
  useNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationMutation,
} from '../../../hooks';
import { NotificationItem, NotificationType } from '../../../types';

import ClockIconSvg from '../../../assets/icons/clockIcon.svg';
import ShieldCheckIconSvg from '../../../assets/icons/shieldCheckIcon.svg';
import BookOpenIconSvg from '../../../assets/icons/bookOpenIcon.svg';
import AppUpdateIconSvg from '../../../assets/icons/appUpdateIcon.svg';
import BanknoteIconSvg from '../../../assets/icons/banknoteIcon.svg';
import ReferFriendIconSvg from '../../../assets/icons/referFriendIcon.svg';
import BellSvg from '../../../assets/icons/bell.svg';
import DeleteSvg from '../../../assets/icons/Delete.svg';

export interface NotificationScreenProps {
  onBack?: () => void;
  onNotificationPress?: (item: NotificationItem) => void;
}

type ListItem =
  | { type: 'header'; id: string; title: string }
  | { type: 'item'; id: string; data: NotificationItem };

const formatRelativeTime = (isoString?: string) => {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return isoString;
  }
};

export const NotificationScreen: React.FC<NotificationScreenProps> = ({
  onBack,
  onNotificationPress,
}) => {
  const navigation = useNavigation<any>();
  const [unreadOnly, setUnreadOnly] = useState(false);

  const {
    data,
    isLoading,
    isRefetching,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useNotificationsQuery(unreadOnly);

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const markReadMutation = useMarkNotificationReadMutation();
  const markAllReadMutation = useMarkAllNotificationsReadMutation();
  const deleteMutation = useDeleteNotificationMutation();

  const allNotifications: NotificationItem[] = useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap((page) => page?.data?.notifications || []);
  }, [data]);

  const unreadCount = data?.pages?.[0]?.data?.unreadCount ?? 0;

  const listItems: ListItem[] = useMemo(() => {
    if (allNotifications.length === 0) return [];

    const todayItems: NotificationItem[] = [];
    const yesterdayItems: NotificationItem[] = [];
    const earlierItems: NotificationItem[] = [];

    allNotifications.forEach((item) => {
      const grp = (item.group || '').toLowerCase();
      if (grp === 'today') {
        todayItems.push(item);
      } else if (grp === 'yesterday') {
        yesterdayItems.push(item);
      } else {
        earlierItems.push(item);
      }
    });

    const items: ListItem[] = [];

    if (todayItems.length > 0) {
      items.push({ type: 'header', id: 'hdr_today', title: 'Today' });
      todayItems.forEach((it) => items.push({ type: 'item', id: it.id, data: it }));
    }

    if (yesterdayItems.length > 0) {
      items.push({ type: 'header', id: 'hdr_yesterday', title: 'Yesterday' });
      yesterdayItems.forEach((it) => items.push({ type: 'item', id: it.id, data: it }));
    }

    if (earlierItems.length > 0) {
      items.push({ type: 'header', id: 'hdr_earlier', title: 'Earlier' });
      earlierItems.forEach((it) => items.push({ type: 'item', id: it.id, data: it }));
    }

    return items;
  }, [allNotifications]);

  const handleNotificationPress = (item: NotificationItem) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }

    if (onNotificationPress) {
      onNotificationPress(item);
      return;
    }

    const targetScreen = (item.data?.screen || '').toLowerCase().trim();
    const notifType = (item.type || '').toLowerCase().trim();
    const params = item.data?.params || item.data || {};
    const sessionId = item.data?.sessionId || item.data?.bookingId || (notifType.includes('session') ? item.data?.id : undefined);
    const expertId = item.data?.expertId || (notifType.includes('expert') ? item.data?.id : undefined);
    const articleId = item.data?.articleId || (notifType.includes('article') ? item.data?.id : undefined);

    if (
      targetScreen === 'session' ||
      targetScreen === 'sessions' ||
      targetScreen === 'mybookings' ||
      targetScreen === 'bookings' ||
      targetScreen === 'sessiondetails' ||
      notifType === 'session_reminder' ||
      notifType === 'session_completed'
    ) {
      if (sessionId) {
        navigation.navigate('SessionDetails', { id: sessionId, sessionId });
      } else {
        navigation.navigate('Main', { screen: 'Session' });
      }
      return;
    }

    if (
      targetScreen === 'expert' ||
      targetScreen === 'experts' ||
      targetScreen === 'marketplace' ||
      targetScreen === 'expertdetail'
    ) {
      if (expertId) {
        navigation.navigate('ExpertDetail', { id: expertId, expertId });
      } else {
        navigation.navigate('Main', {
          screen: 'Expert',
          params: { viewMode: params?.viewMode || 'marketplace' },
        });
      }
      return;
    }

    if (targetScreen === 'wallet' || notifType === 'wallet') {
      navigation.navigate('Wallet');
      return;
    }

    if (
      targetScreen === 'referral' ||
      targetScreen === 'refer' ||
      targetScreen === 'refer_a_friend' ||
      targetScreen === 'referafriend' ||
      notifType === 'referral'
    ) {
      navigation.navigate('ReferAFriend');
      return;
    }

    if (
      targetScreen === 'journal' ||
      targetScreen === 'journalentries' ||
      notifType === 'journal'
    ) {
      navigation.navigate('JournalEntries');
      return;
    }

    if (
      targetScreen === 'article' ||
      targetScreen === 'articles' ||
      targetScreen === 'wellnessarticle' ||
      targetScreen === 'wellnessarticledetail' ||
      notifType === 'new_article'
    ) {
      if (articleId) {
        navigation.navigate('WellnessArticleDetail', { id: articleId });
      } else {
        navigation.navigate('Main', { screen: 'Home' });
      }
      return;
    }

    if (
      targetScreen === 'coupon' ||
      targetScreen === 'coupons' ||
      targetScreen === 'offer' ||
      notifType === 'offer'
    ) {
      navigation.navigate('ApplyCoupon');
      return;
    }

    if (targetScreen === 'sos' || notifType === 'sos') {
      navigation.navigate('Sos');
      return;
    }

    if (targetScreen === 'profile' || notifType === 'profile') {
      navigation.navigate('Main', { screen: 'Profile' });
      return;
    }

    if (item.data?.screen) {
      try {
        navigation.navigate(item.data.screen, params);
      } catch {
        navigation.navigate('Main', { screen: 'Home' });
      }
    }
  };

  const handleMarkAllRead = () => {
    if (unreadCount > 0) {
      markAllReadMutation.mutate();
    }
  };

  const handleDeleteNotification = (id: string) => {
    deleteMutation.mutate(id);
  };

  const renderNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'wallet':
        return (
          <View style={[styles.iconBadge, styles.badgeGreenBg]}>
            <BanknoteIconSvg width={20} height={20} color={theme.colors.forestGreen} />
          </View>
        );
      case 'referral':
        return (
          <View style={[styles.iconBadge, styles.badgePurpleBg]}>
            <ReferFriendIconSvg width={20} height={20} color={theme.colors.purple} />
          </View>
        );
      case 'offer':
        return (
          <View style={[styles.iconBadge, styles.badgeAmberBg]}>
            <BellSvg width={20} height={20} color={theme.colors.yellowIcon} />
          </View>
        );
      case 'session_reminder':
        return (
          <View style={[styles.iconBadge, { backgroundColor: theme.colors.greenBg }]}>
            <ClockIconSvg width={20} height={20} color={theme.colors.greenIcon} />
          </View>
        );
      case 'session_completed':
        return (
          <View style={[styles.iconBadge, { backgroundColor: theme.colors.lightBlue }]}>
            <ShieldCheckIconSvg width={20} height={20} color={theme.colors.blueText} />
          </View>
        );
      case 'new_article':
        return (
          <View style={[styles.iconBadge, { backgroundColor: theme.colors.purpleBg }]}>
            <BookOpenIconSvg width={20} height={20} color={theme.colors.purpleIcon} />
          </View>
        );
      case 'journal':
        return (
          <View style={[styles.iconBadge, { backgroundColor: theme.colors.greenBg }]}>
            <BookOpenIconSvg width={20} height={20} color={theme.colors.greenIcon} />
          </View>
        );
      case 'app_update':
        return (
          <View style={[styles.iconBadge, { backgroundColor: theme.colors.yellowBg }]}>
            <AppUpdateIconSvg width={20} height={20} color={theme.colors.yellowIcon} />
          </View>
        );
      case 'general':
      default:
        return (
          <View style={[styles.iconBadge, styles.badgeBlueBg]}>
            <BellSvg width={20} height={20} color={theme.colors.purple} />
          </View>
        );
    }
  };

  const renderItem = ({ item }: { item: ListItem }) => {
    if (item.type === 'header') {
      return (
        <AppText variant="subtitle" style={styles.sectionTitle}>
          {item.title}
        </AppText>
      );
    }

    const n = item.data;
    const isUnread = !n.isRead;

    return (
      <View>
        <TouchableOpacity
          style={[
            styles.notificationItem,
            isUnread && styles.unreadNotificationItem,
          ]}
          activeOpacity={0.75}
          onPress={() => handleNotificationPress(n)}
        >
          {renderNotificationIcon(n.type)}

          <View style={styles.contentColumn}>
            <View style={styles.titleRow}>
              <AppText style={styles.itemTitle} numberOfLines={1}>
                {n.title}
              </AppText>
              {isUnread && <View style={styles.unreadDot} />}
            </View>

            <AppText style={styles.itemMessage} numberOfLines={3}>
              {n.body}
            </AppText>

            <View style={styles.bottomRow}>
              <AppText style={styles.itemTime}>
                {formatRelativeTime(n.createdAt)}
              </AppText>

              <TouchableOpacity
                style={styles.deleteButton}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                onPress={() => handleDeleteNotification(n.id)}
              >
                <DeleteSvg width={14} height={14} color={theme.colors.gray} />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
        <View style={styles.divider} />
      </View>
    );
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      renderBackground={() => <BottomWave />}
    >
      <View style={styles.container}>
        <AppHeader
          title="Notification"
          onBackPress={onBack || (() => navigation.goBack())}
          backgroundColor={theme.colors.white}
        />

        <View style={styles.headerBar}>
          <View style={styles.filtersRow}>
            <TouchableOpacity
              style={[
                styles.filterChip,
                !unreadOnly && styles.filterChipActive,
              ]}
              activeOpacity={0.75}
              onPress={() => setUnreadOnly(false)}
            >
              <AppText
                style={[
                  styles.filterChipText,
                  !unreadOnly && styles.filterChipTextActive,
                ]}
              >
                All
              </AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                unreadOnly && styles.filterChipActive,
              ]}
              activeOpacity={0.75}
              onPress={() => setUnreadOnly(true)}
            >
              <AppText
                style={[
                  styles.filterChipText,
                  unreadOnly && styles.filterChipTextActive,
                ]}
              >
                Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
              </AppText>
            </TouchableOpacity>
          </View>

          {unreadCount > 0 && (
            <TouchableOpacity
              style={styles.markAllButton}
              activeOpacity={0.7}
              onPress={handleMarkAllRead}
              disabled={markAllReadMutation.isPending}
            >
              <AppText style={styles.markAllText}>
                {markAllReadMutation.isPending ? 'Marking...' : 'Mark all read'}
              </AppText>
            </TouchableOpacity>
          )}
        </View>

        {isLoading && !isRefetching ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.colors.purple} />
            <AppText style={[styles.emptySubtitle, styles.emptySubtitleWithMargin]}>
              Loading notifications...
            </AppText>
          </View>
        ) : listItems.length === 0 ? (
          <View style={styles.centerContainer}>
            <BellSvg width={48} height={48} color={theme.colors.gray} />
            <AppText style={styles.emptyTitle}>
              {unreadOnly ? 'No unread notifications' : 'No notifications yet'}
            </AppText>
            <AppText style={styles.emptySubtitle}>
              {unreadOnly
                ? 'You are all caught up!'
                : 'When you get reminders, updates, or wallet transactions, they will show up here.'}
            </AppText>
          </View>
        ) : (
          <FlatList
            data={listItems}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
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
                refreshing={isRefetching}
                onRefresh={() => {
                  refetch();
                }}
                tintColor={theme.colors.purple}
                colors={[theme.colors.purple]}
              />
            }
            ListFooterComponent={
              isFetchingNextPage ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color={theme.colors.purple} />
                </View>
              ) : undefined
            }
          />
        )}
      </View>
    </ScreenWrapper>
  );
};
