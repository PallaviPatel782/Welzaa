import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../config/theme';
import { AppText } from '../common';
import CloseIconSvg from '../../assets/icons/closeIcon.svg';

interface OrgCreditConfirmModalProps {
  visible: boolean;
  creditsRequired?: number;
  remainingCredits?: number | null;
  isLoadingBalance?: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const OrgCreditConfirmModal: React.FC<OrgCreditConfirmModalProps> = ({
  visible,
  creditsRequired = 1,
  remainingCredits = null,
  isLoadingBalance = false,
  isSubmitting = false,
  onClose,
  onConfirm,
}) => {
  const insets = useSafeAreaInsets();
  const hasKnownBalance = typeof remainingCredits === 'number' && !isNaN(remainingCredits);
  const hasInsufficientCredits =
    !isLoadingBalance && hasKnownBalance && remainingCredits < creditsRequired;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={isSubmitting ? undefined : onClose}>
        <View
          style={[
            styles.backdrop,
            { paddingBottom: Math.max(insets.bottom + 16, 28) },
          ]}
        >
          <TouchableWithoutFeedback>
            <View style={styles.sheet}>
              <View style={styles.headerRow}>
                <AppText style={styles.title}>Credit Use</AppText>
                <TouchableOpacity
                  onPress={onClose}
                  disabled={isSubmitting}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <CloseIconSvg width={20} height={20} color={theme.colors.gray} />
                </TouchableOpacity>
              </View>

              <View style={styles.illustrationWrapper}>
                <Image
                  source={require('../../assets/illustrations/credit.webp')}
                  style={{ width: 151, height: 125 }}
                  resizeMode="contain"
                />
              </View>

              <AppText
                style={
                  hasInsufficientCredits ? styles.insufficientText : styles.creditMessageText
                }
              >
                {hasInsufficientCredits
                  ? `Insufficient organization credits (${remainingCredits} Credit left)`
                  : `${creditsRequired} Credit will be used for the session booking`}
              </AppText>

              {hasKnownBalance && !hasInsufficientCredits && (
                <AppText style={styles.balanceSubtext}>
                  Available balance: {remainingCredits} Credit
                </AppText>
              )}

              <View style={styles.divider} />

              <TouchableOpacity
                style={[
                  styles.continueBtn,
                  (hasInsufficientCredits || isSubmitting || isLoadingBalance) &&
                    styles.continueBtnDisabled,
                ]}
                activeOpacity={0.85}
                disabled={hasInsufficientCredits || isSubmitting || isLoadingBalance}
                onPress={onConfirm}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={theme.colors.white} />
                ) : (
                  <AppText style={styles.continueBtnText}>
                    {hasInsufficientCredits
                      ? 'Insufficient Credits'
                      : isLoadingBalance
                        ? 'Checking Credits...'
                        : 'Continue'}
                  </AppText>
                )}
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlayDark,
    justifyContent: 'flex-end',
    padding: 16,
  },
  sheet: {
    backgroundColor: theme.colors.white,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 22,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontFamily: theme.fonts.semibold,
    fontSize: 18,
    color: theme.colors.navy,
  },
  illustrationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  creditMessageText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 14.5,
    color: theme.colors.greenIcon,
    textAlign: 'center',
    marginTop: 12,
  },
  insufficientText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 14.5,
    color: theme.colors.errorBright,
    textAlign: 'center',
    marginTop: 12,
  },
  balanceSubtext: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
    textAlign: 'center',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderLight,
    marginTop: 18,
    marginBottom: 16,
  },
  continueBtn: {
    backgroundColor: theme.colors.purple,
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtnDisabled: {
    opacity: 0.55,
  },
  continueBtnText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 15.5,
    color: theme.colors.white,
  },
});
