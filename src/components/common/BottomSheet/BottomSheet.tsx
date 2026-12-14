import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Platform,
  Keyboard,
  ScrollView,
  BackHandler,
  StyleProp,
  ViewStyle,
  DimensionValue,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../../config/theme';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  headerRight?: React.ReactNode;
  headerComponent?: React.ReactNode;
  showHandleBar?: boolean;
  showCloseButton?: boolean;
  closeOnBackdropPress?: boolean;
  onBackdropPress?: () => void;
  maxHeight?: DimensionValue;
  minHeight?: DimensionValue;
  children: React.ReactNode;
  footer?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  scrollEnabled?: boolean;
  keyboardVerticalOffset?: number;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  title,
  subtitle,
  headerRight,
  headerComponent,
  showHandleBar = true,
  showCloseButton = true,
  closeOnBackdropPress = true,
  onBackdropPress,
  maxHeight = '90%',
  minHeight = 280,
  children,
  footer,
  contentStyle,
  containerStyle,
  scrollEnabled = true,
  keyboardVerticalOffset = Platform.OS === 'ios' ? 20 : 0,
}) => {
  const insets = useSafeAreaInsets();
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setAndroidKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onClose();
        return true;
      },
    );

    return () => {
      backHandler.remove();
    };
  }, [visible, onClose]);

  if (!visible) return null;

  const handleBackdropPress = () => {
    if (onBackdropPress) {
      onBackdropPress();
    } else if (closeOnBackdropPress) {
      Keyboard.dismiss();
      onClose();
    }
  };

  const bottomPadding = Math.max(insets.bottom, 16);

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={keyboardVerticalOffset}
          style={styles.keyboardView}
          pointerEvents="box-none"
        >
          <View
            style={[
              styles.sheetCard,
              {
                maxHeight,
                minHeight,
                paddingBottom: bottomPadding,
                marginBottom:
                  Platform.OS === 'android' && androidKeyboardHeight > 0
                    ? androidKeyboardHeight
                    : 0,
              },
              containerStyle,
            ]}
          >
            {showHandleBar && <View style={styles.handleBar} />}

            {headerComponent ? (
              headerComponent
            ) : title || showCloseButton || headerRight ? (
              <View style={styles.header}>
                <View style={styles.headerTextContainer}>
                  {typeof title === 'string' ? (
                    <Text style={styles.title}>{title}</Text>
                  ) : (
                    title
                  )}
                  {typeof subtitle === 'string' ? (
                    <Text style={styles.subtitle}>{subtitle}</Text>
                  ) : (
                    subtitle
                  )}
                </View>

                <View style={styles.headerRightContainer}>
                  {headerRight}
                  {showCloseButton && (
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={onClose}
                      activeOpacity={0.7}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Text style={styles.closeText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ) : null}

            {scrollEnabled ? (
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.scrollContent, contentStyle]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={false}
                nestedScrollEnabled
              >
                {children}
              </ScrollView>
            ) : (
              <View style={[styles.bodyContent, contentStyle]}>{children}</View>
            )}

            {footer && <View style={styles.footerContainer}>{footer}</View>}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlayMedium,
    justifyContent: 'flex-end',
  },
  keyboardView: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    width: '100%',
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 16,
  },
  handleBar: {
    width: 44,
    height: 4,
    backgroundColor: theme.colors.lightGray,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  headerTextContainer: {
    flex: 1,
    paddingRight: 10,
  },
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.black,
  },
  subtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
    marginTop: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 16,
    color: theme.colors.darkText,
    fontFamily: theme.fonts.bold,
    lineHeight: 18,
  },
  scrollView: {
    flexShrink: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  bodyContent: {
    flexShrink: 1,
  },
  footerContainer: {
    marginTop: 12,
    paddingTop: 8,
  },
});
