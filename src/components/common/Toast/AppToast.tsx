import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  StatusBar,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUIStore, ToastMessage } from '../../../store/useUIStore';
import { theme } from '../../../config/theme';

export const AppToast: React.FC = () => {
  const toasts = useUIStore((state) => state.toasts);
  const hideToast = useUIStore((state) => state.hideToast);

  if (toasts.length === 0) return null;

  return (
    <SafeAreaView edges={['top']} pointerEvents="box-none" style={styles.container}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => hideToast(toast.id)} />
      ))}
    </SafeAreaView>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({ toast, onClose }) => {
  const isError = toast.type === 'error';
  const isSuccess = toast.type === 'success';
  const isWarning = toast.type === 'warning';

  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 80,
      friction: 10,
    }).start();
  }, [anim]);

  const handleDismiss = () => {
    Animated.timing(anim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => onClose());
  };

  const bgColor = isError
    ? theme.colors.toastErrorBg
    : isSuccess
    ? theme.colors.toastSuccessBg
    : isWarning
    ? theme.colors.noteYellowBg
    : theme.colors.headerBlue;

  const borderColor = isError
    ? theme.colors.moodAngryBorder
    : isSuccess
    ? theme.colors.moodHappyBorder
    : isWarning
    ? theme.colors.moodConfusedBorder
    : theme.colors.softBlueBorder;

  const badgeBg = isError
    ? theme.colors.moodAngryBg
    : isSuccess
    ? theme.colors.lightGreenBg
    : isWarning
    ? theme.colors.yellowBg
    : theme.colors.toastInfoBorder;

  const textColor = isError
    ? theme.colors.toastErrorText
    : isSuccess
    ? theme.colors.toastSuccessText
    : isWarning
    ? theme.colors.toastWarningText
    : theme.colors.toastInfoText;

  const iconSymbol = isError ? '!' : isSuccess ? '✓' : isWarning ? '⚠' : 'ℹ';
  const displayTitle =
    toast.title ||
    (isError ? 'Error' : isSuccess ? 'Success' : isWarning ? 'Warning' : 'Notice');

  return (
    <Animated.View
      style={[
        styles.animatedWrapper,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [-24, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleDismiss}
        style={[
          styles.toastCard,
          { backgroundColor: bgColor, borderColor },
        ]}
      >
        <View style={[styles.iconBadge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.iconText, { color: textColor }]}>{iconSymbol}</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.toastTitle, { color: textColor }]}>{displayTitle}</Text>
          <Text style={[styles.toastMessage, { color: textColor }]}>{toast.message}</Text>
        </View>

        <TouchableOpacity
          onPress={handleDismiss}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.closeBtn}
        >
          <Text style={[styles.closeBtnText, { color: textColor }]}>✕</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 6 : 8,
    left: 0,
    right: 0,
    zIndex: 999999,
    elevation: 999999,
    paddingHorizontal: 16,
    gap: 8,
  },
  animatedWrapper: {
    width: '100%',
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 12,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 15,
    fontWeight: 'bold',
    lineHeight: 18,
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  toastTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    marginBottom: 2,
    fontWeight: '700',
  },
  toastMessage: {
    fontFamily: theme.fonts.medium,
    fontSize: 12.5,
    lineHeight: 17,
  },
  closeBtn: {
    padding: 4,
    opacity: 0.7,
  },
  closeBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
