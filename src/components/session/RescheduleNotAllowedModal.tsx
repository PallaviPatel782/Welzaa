import React from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, ExpertAvatar } from '../common';
import { theme } from '../../config/theme';
import VerifiedBadgeSvg from '../../assets/icons/verifiedBadge.svg';
import { getSessionDoctorAvatar } from '../../utils/sessionAvatar';

interface RescheduleNotAllowedModalProps {
  visible: boolean;
  onClose: () => void;
  message?: string;
  session?: {
    doctorName?: string;
    specialty?: string;
    profileImage?: string | null;
    avatarKey?: string;
    AvatarComponent?: React.FC<any>;
    rescheduleMessage?: string | null;
    expert?: {
      name?: string;
      professionalTitle?: string;
      profileImage?: string | null;
    };
    [key: string]: any;
  };
}

export const RescheduleNotAllowedModal: React.FC<RescheduleNotAllowedModalProps> = ({
  visible,
  onClose,
  message,
  session,
}) => {
  const doctorName = session?.expert?.name || session?.doctorName || 'Expert';
  const specialty = session?.expert?.professionalTitle || session?.specialty || '';
  const profileImage = session?.expert?.profileImage || session?.profileImage;
  const AvatarComp = getSessionDoctorAvatar(session);
  const displayMessage =
    message ||
    session?.rescheduleMessage ||
    'Sessions cannot be rescheduled within 4 hours of the scheduled start time.';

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
            <SafeAreaView edges={['bottom']} style={styles.notAllowedContent}>
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>Reschedule Session</AppText>
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeBtn}
                  activeOpacity={0.7}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <AppText style={styles.closeIconText}>✕</AppText>
                </TouchableOpacity>
              </View>

              <View style={styles.alertCard}>
                <View style={styles.redIconCircle}>
                  <AppText style={styles.crossText}>✕</AppText>
                </View>
                <View style={styles.alertTextCol}>
                  <AppText style={styles.alertTitle}>
                    You are not eligible to Reschedule this session.
                  </AppText>
                  <AppText style={styles.alertSubtext}>
                    {displayMessage}
                  </AppText>
                </View>
              </View>

              <View style={styles.expertCard}>
                <View style={styles.avatarWrapper}>
                  <View style={styles.avatarBox}>
                    <ExpertAvatar
                      uri={profileImage}
                      name={doctorName}
                      AvatarComponent={AvatarComp}
                      width={50}
                      height={50}
                      borderRadius={25}
                    />
                  </View>
                  <View style={styles.badgeOverlay}>
                    <VerifiedBadgeSvg width={14} height={14} />
                  </View>
                </View>

                <View style={styles.expertTextCol}>
                  <AppText style={styles.expertTitle}>Expert Session</AppText>
                  <AppText style={styles.doctorName}>{doctorName}</AppText>
                  {Boolean(specialty) && (
                    <AppText style={styles.specialty}>{specialty.toUpperCase()}</AppText>
                  )}
                </View>
              </View>

              <TouchableOpacity
                style={styles.gotItButton}
                activeOpacity={0.85}
                onPress={onClose}
              >
                <AppText style={styles.gotItButtonText}>Got it</AppText>
              </TouchableOpacity>
            </SafeAreaView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlayMedium,
    justifyContent: 'flex-end',
  },
  notAllowedContent: {
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'android' ? 32 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: theme.colors.dark,
  },
  closeBtn: {
    padding: 4,
  },
  closeIconText: {
    fontSize: 18,
    color: theme.colors.neutralSlate,
    fontWeight: 'bold',
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.errorTintBg,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.errorTintBorder,
  },
  redIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.errorBright,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  crossText: {
    color: theme.colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  alertTextCol: {
    flex: 1,
  },
  alertTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.errorDeepText,
    marginBottom: 2,
  },
  alertSubtext: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.errorActionRed,
    lineHeight: 18,
  },
  expertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 14,
  },
  avatarBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: theme.colors.purpleBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.purpleBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: theme.fonts.bold,
    fontSize: 20,
    color: theme.colors.purple,
  },
  badgeOverlay: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: theme.colors.white,
    borderRadius: 10,
    padding: 2,
  },
  expertTextCol: {
    flex: 1,
  },
  expertTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.dark,
  },
  doctorName: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
    marginTop: 2,
  },
  specialty: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
    marginTop: 2,
  },
  gotItButton: {
    backgroundColor: theme.colors.purple,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  gotItButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: theme.colors.white,
  },
});
