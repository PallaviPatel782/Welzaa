import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { theme } from '../../../config/theme';
import { useNetworkStore } from '../../../store/useNetworkStore';
import { appQueryClient } from '../../../api/queryClient';

interface NetworkStatusBannerProps {
  hasCachedData?: boolean;
  onRetry?: () => void;
  placement?: 'top' | 'bottom';
}

export const NetworkStatusBanner: React.FC<NetworkStatusBannerProps> = ({
  hasCachedData = true,
  onRetry,
  placement = 'bottom',
}) => {
  const isOnline = useNetworkStore(state => state.isOnline);
  const showBackOnline = useNetworkStore(state => state.showBackOnline);
  const isChecking = useNetworkStore(state => state.isChecking);
  const checkConnection = useNetworkStore(state => state.checkConnection);

  const isVisible = !isOnline || showBackOnline;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: isVisible ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [isVisible, slideAnim]);

  if (!isVisible) {
    return null;
  }

  const isOfflineMode = !isOnline;

  const handleRetryPress = async () => {
    const connected = await checkConnection();
    if (connected) {
      if (onRetry) {
        onRetry();
      } else {
        appQueryClient.invalidateQueries({ refetchType: 'active' }).catch(() => {});
      }
    }
  };

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.absoluteContainer,
        placement === 'top' ? styles.topPlacement : styles.bottomPlacement,
        {
          opacity: slideAnim,
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: placement === 'top' ? [-18, 0] : [18, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View
        style={[
          styles.bannerBorderBox,
          isOfflineMode ? styles.offlineBox : styles.onlineBox,
        ]}
      >
        <View style={styles.leftSection}>
          <View
            style={[
              styles.statusDot,
              isOfflineMode ? styles.offlineDot : styles.onlineDot,
            ]}
          />
          <View style={styles.textGroup}>
            <Text
              style={[
                styles.titleText,
                isOfflineMode ? styles.offlineTitle : styles.onlineTitle,
              ]}
              numberOfLines={1}
            >
              {isOfflineMode
                ? 'No internet connection'
                : 'Back online'}
            </Text>
            <Text
              style={[
                styles.subtitleText,
                isOfflineMode ? styles.offlineSubtitle : styles.onlineSubtitle,
              ]}
              numberOfLines={1}
            >
              {isOfflineMode
                ? hasCachedData
                  ? 'Showing saved data • Turn on internet to refresh'
                  : 'Check your Wi-Fi or mobile data'
                : 'Connected • Updating latest data'}
            </Text>
          </View>
        </View>

        {isOfflineMode && (
          <TouchableOpacity
            style={styles.retryButton}
            activeOpacity={0.8}
            disabled={isChecking}
            onPress={handleRetryPress}
          >
            {isChecking ? (
              <ActivityIndicator size="small" color={theme.colors.white} />
            ) : (
              <Text style={styles.retryText}>Retry</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  absoluteContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 50,
    elevation: 14,
  },
  topPlacement: {
    top: 0,
  },
  bottomPlacement: {
    bottom: '100%',
  },
  bannerBorderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderTopWidth: 2,
    borderBottomWidth: 1.5,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 6,
  },
  offlineBox: {
    backgroundColor: theme.colors.toastErrorBg,
    borderTopColor: theme.colors.dangerRed,
    borderBottomColor: theme.colors.dangerRed,
  },
  onlineBox: {
    backgroundColor: theme.colors.toastSuccessBg,
    borderTopColor: theme.colors.greenIcon,
    borderBottomColor: theme.colors.greenIcon,
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    marginRight: 10,
  },
  offlineDot: {
    backgroundColor: theme.colors.dangerRed,
  },
  onlineDot: {
    backgroundColor: theme.colors.greenIcon,
  },
  textGroup: {
    flex: 1,
  },
  titleText: {
    fontFamily: theme.fonts.bold,
    fontSize: 12.5,
    lineHeight: 16,
  },
  offlineTitle: {
    color: theme.colors.errorDeepText,
  },
  onlineTitle: {
    color: theme.colors.toastSuccessText,
  },
  subtitleText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    marginTop: 1,
  },
  offlineSubtitle: {
    color: theme.colors.errorActionRed,
  },
  onlineSubtitle: {
    color: theme.colors.greenIcon,
  },
  retryButton: {
    backgroundColor: theme.colors.dangerRed,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    minWidth: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    fontFamily: theme.fonts.bold,
    fontSize: 11.5,
    color: theme.colors.white,
  },
});
