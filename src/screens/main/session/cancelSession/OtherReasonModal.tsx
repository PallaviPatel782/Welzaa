import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { AppText } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { styles } from './styles';

interface OtherReasonModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (reasonText: string) => void;
  initialReason?: string;
}

export const OtherReasonModal: React.FC<OtherReasonModalProps> = ({
  visible,
  onClose,
  onSave,
  initialReason = '',
}) => {
  const [reason, setReason] = useState(initialReason);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (visible) {
      setReason(initialReason);
    }
  }, [visible, initialReason]);

  const handleClear = () => {
    setReason('');
  };

  const handleContinue = () => {
    onSave(reason.trim());
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={[
                styles.modalContent,
                keyboardHeight > 0 && { marginBottom: keyboardHeight },
              ]}
            >
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>Others</AppText>
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeBtn}
                  activeOpacity={0.7}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <AppText style={{ fontSize: 18, color: theme.colors.neutralSlate, fontWeight: 'bold' }}>
                    ✕
                  </AppText>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.modalInput}
                placeholder="eg. Had to postpone due to a Family commitment."
                placeholderTextColor={theme.colors.placeholderCoolGray}
                multiline
                value={reason}
                onChangeText={setReason}
                maxLength={200}
                autoFocus
              />

              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={styles.clearBtn}
                  onPress={handleClear}
                  activeOpacity={0.8}
                >
                  <AppText style={styles.clearBtnText}>Clear All</AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.continueBtn}
                  onPress={handleContinue}
                  activeOpacity={0.8}
                >
                  <AppText style={styles.continueBtnText}>Continue</AppText>
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};
