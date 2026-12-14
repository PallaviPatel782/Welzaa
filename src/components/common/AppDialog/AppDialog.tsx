import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { useUIStore, AppDialogButton } from '../../../store/useUIStore';
import { theme } from '../../../config/theme';
import { AppText } from '../AppText';
import CloseIconSvg from '../../../assets/icons/closeIcon.svg';

export const AppDialog: React.FC = () => {
  const dialogs = useUIStore((state) => state.dialogs);
  const hideDialog = useUIStore((state) => state.hideDialog);

  const activeDialog = dialogs[0];
  if (!activeDialog) return null;

  const buttons: AppDialogButton[] =
    activeDialog.buttons && activeDialog.buttons.length > 0
      ? activeDialog.buttons
      : [{ text: 'OK', style: 'default' }];

  const isCancelable = activeDialog.cancelable !== false;
  const isStacked = buttons.length > 2;

  const handleBackdropPress = () => {
    if (!isCancelable) return;
    const cancelBtn = buttons.find((b) => b.style === 'cancel');
    hideDialog(activeDialog.id);
    cancelBtn?.onPress?.();
  };

  const handleButtonPress = (btn: AppDialogButton) => {
    hideDialog(activeDialog.id);
    btn.onPress?.();
  };

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      onRequestClose={handleBackdropPress}
    >
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <AppText style={styles.title}>{activeDialog.title}</AppText>
                {isCancelable && (
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={handleBackdropPress}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <CloseIconSvg width={16} height={16} color={theme.colors.gray} />
                  </TouchableOpacity>
                )}
              </View>

              {Boolean(activeDialog.message) && (
                <AppText style={styles.message}>{activeDialog.message}</AppText>
              )}

              <View style={styles.divider} />

              <View style={isStacked ? styles.stackedActions : styles.rowActions}>
                {buttons.map((btn, idx) => {
                  const isCancel = btn.style === 'cancel';
                  const isDestructive = btn.style === 'destructive';
                  return (
                    <TouchableOpacity
                      key={`${btn.text}_${idx}`}
                      activeOpacity={0.85}
                      onPress={() => handleButtonPress(btn)}
                      style={[
                        styles.actionBtn,
                        !isStacked && styles.actionBtnFlex,
                        isCancel
                          ? styles.cancelBtn
                          : isDestructive
                            ? styles.destructiveBtn
                            : styles.primaryBtn,
                      ]}
                    >
                      <AppText
                        style={[
                          styles.actionText,
                          isCancel ? styles.cancelText : styles.solidText,
                        ]}
                      >
                        {btn.text}
                      </AppText>
                    </TouchableOpacity>
                  );
                })}
              </View>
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
    backgroundColor: theme.colors.overlayModal,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: theme.colors.white,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.navy,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.colors.bgLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    fontFamily: theme.fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: theme.colors.subtextSlate,
    marginBottom: 6,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderLight,
    marginTop: 10,
    marginBottom: 14,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 10,
  },
  stackedActions: {
    gap: 10,
  },
  actionBtn: {
    minHeight: 46,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnFlex: {
    flex: 1,
  },
  primaryBtn: {
    backgroundColor: theme.colors.purple,
  },
  destructiveBtn: {
    backgroundColor: theme.colors.red,
  },
  cancelBtn: {
    backgroundColor: theme.colors.bgLight,
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
  },
  actionText: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    textAlign: 'center',
  },
  solidText: {
    color: theme.colors.white,
  },
  cancelText: {
    color: theme.colors.darkText,
  },
});
