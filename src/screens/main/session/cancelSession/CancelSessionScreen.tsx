import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { FormContainer, ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText } from '../../../../components/common';
import {
  OtherReasonModal,
  CancelNotAllowedModal,
  DoctorSummaryCard,
} from '../../../../components/session';
import { theme } from '../../../../config/theme';
import { CancellationReason } from '../../../../types';
import { useCancelBookingMutation } from '../../../../hooks';
import { showApiToast, getErrorMessage, showAppAlert } from '../../../../utils/error';

import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import CancelSvg from '../../../../assets/icons/cancel.svg';
import EditIconSvg from '../../../../assets/icons/Edit.svg';
import NoteSvg from '../../../../assets/icons/note.svg';
import { styles } from './styles';

const CANCELLATION_REASONS: CancellationReason[] = [
  {
    id: 'schedule_conflict',
    title: 'Schedule Conflict',
    subtext: "I'm not available at this time.",
  },
  {
    id: 'weather',
    title: 'Weather Conditions',
    subtext: 'Severe weather makes it difficult.',
  },
  {
    id: 'dont_need',
    title: "Don't Need Service Anymore",
    subtext: 'Circumstances changed.',
  },
  {
    id: 'reschedule_later',
    title: 'Want To Reschedule Later',
    subtext: 'Prefer a different time.',
  },
  {
    id: 'personal',
    title: 'Personal Reasons',
    subtext: 'Due to personal commitments.',
  },
  {
    id: 'other',
    title: 'Other Reason',
    subtext: 'Other reason not listed above.',
  },
];

export const CancelSessionScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const isEligible = route.params?.isEligible !== undefined ? route.params.isEligible : true;
  const session = route.params?.session || {
    doctorName: 'Expert',
    specialty: '',
  };

  const sessionId: string =
    session.id ||
    session._id ||
    session.bookingId ||
    '';

  const refundPreview = route.params?.refundPreview || session.refundPreview;

  const [selectedReasonId, setSelectedReasonId] = useState<string>('schedule_conflict');
  const [customReasonText, setCustomReasonText] = useState<string>('');
  const [additionalNote, setAdditionalNote] = useState<string>('');
  const [showOtherModal, setShowOtherModal] = useState<boolean>(false);
  const [showNotAllowedModal, setShowNotAllowedModal] = useState<boolean>(!isEligible);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const cancelMutation = useCancelBookingMutation();

  const handleSelectReason = (reasonId: string) => {
    setSelectedReasonId(reasonId);
    if (reasonId === 'other') {
      setShowOtherModal(true);
    }
  };

  const handleSaveOtherReason = (text: string) => {
    setCustomReasonText(text);
  };

  const handleConfirmCancellation = () => {
    if (!isEligible) {
      setShowNotAllowedModal(true);
      return;
    }

    const chosen = CANCELLATION_REASONS.find((r) => r.id === selectedReasonId);
    const finalReason =
      selectedReasonId === 'other' && customReasonText.trim()
        ? customReasonText.trim()
        : chosen?.title || 'Schedule Conflict';

    const refundPercent = refundPreview?.percent !== undefined ? `${refundPreview.percent}%` : 'Applicable';
    const refundAmount = refundPreview?.amount ? `₹${refundPreview.amount}` : (session.amountPaid || '');

    showAppAlert(
      'Cancel Session',
      `Are you sure you want to cancel this session?\n\nRefund: ${refundPercent} refund (${refundAmount}) will be credited to your Welzaa Wallet. Note: Cancellations under 4 hours are not eligible for a refund.`,
      [
        { text: 'Keep Session', style: 'cancel' },
        {
          text: 'Confirm Cancel',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              const res = await cancelMutation.mutateAsync({
                id: sessionId,
                payload: {
                  reason: finalReason,
                  additionalNote: additionalNote.trim() || undefined,
                },
              });
              setIsLoading(false);
              showApiToast(
                'success',
                res?.data?.message || 'Session cancelled successfully. Refund credited to your wallet.',
              );
              navigation.goBack();
            } catch (err: any) {
              setIsLoading(false);
              showApiToast('error', getErrorMessage(err, 'Failed to cancel session.'));
            }
          },
        },
      ],
    );
  };

  return (
    <ScreenWrapper backgroundColor={theme.colors.bgLight} edges={['top', 'left', 'right', 'bottom']}>
      <AppHeader
        title="Cancel Session"
        onBackPress={() => navigation.goBack()}
        backgroundColor={theme.colors.bgLight}
      />

      <View style={styles.mainContainer}>
        <FormContainer
          style={styles.mainContainer}
          contentContainerStyle={styles.scrollContent}
          scrollToEndOnKeyboard={true}
          footer={
            <View style={styles.bottomBar}>
              <TouchableOpacity
                style={[styles.confirmButton, isLoading && { opacity: 0.7 }]}
                onPress={handleConfirmCancellation}
                activeOpacity={0.8}
                disabled={isLoading}
              >
                {isLoading ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <ActivityIndicator size="small" color={theme.colors.white} style={{ marginRight: 8 }} />
                    <AppText style={styles.confirmButtonText}>Processing Cancellation...</AppText>
                  </View>
                ) : (
                  <AppText style={styles.confirmButtonText}>Confirm Cancellation</AppText>
                )}
              </TouchableOpacity>
            </View>
          }
        >
          <View style={styles.expertCardBox}>
            <DoctorSummaryCard
              doctorName={session.expert?.name || session.doctorName || 'Expert'}
              specialty={session.expert?.professionalTitle || session.specialty || ''}
              profileImage={session.expert?.profileImage || session.profileImage || null}
              AvatarComponent={session.AvatarComponent}
            />
          </View>

          <View style={styles.noticeBox}>
            <EditIconSvg width={18} height={18} color={theme.colors.ochreText} style={styles.noticeIcon} />
            <AppText style={styles.noticeText}>
              Refund is 100% 24h+ before start, 50% between 12-24h, and none under 12h. Cancellations in the last 4h are not permitted.
            </AppText>
          </View>

          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Reason for Cancellation</AppText>
            <AppText style={styles.sectionSubtitle}>Please select the reason that best applies.</AppText>
          </View>

          <View style={styles.reasonsList}>
            {CANCELLATION_REASONS.map((reason) => {
              const isSelected = selectedReasonId === reason.id;
              return (
                <TouchableOpacity
                  key={reason.id}
                  style={[styles.reasonCard, isSelected && styles.selectedReasonCard]}
                  onPress={() => handleSelectReason(reason.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.reasonLeftContent}>
                    <View style={styles.reasonIconBox}>
                      {reason.id === 'other' ? (
                        <EditIconSvg width={18} height={18} color={isSelected ? theme.colors.purple : theme.colors.gray} />
                      ) : reason.id === 'dont_need' ? (
                        <CancelSvg width={18} height={18} color={isSelected ? theme.colors.purple : theme.colors.gray} />
                      ) : (
                        <CalendarIconSvg width={18} height={18} color={isSelected ? theme.colors.purple : theme.colors.gray} />
                      )}
                    </View>
                    <View style={styles.reasonTextCol}>
                      <AppText style={[styles.reasonTitle, isSelected && { color: theme.colors.purple }]}>
                        {reason.title}
                      </AppText>
                      <AppText style={styles.reasonSubtext}>
                        {reason.id === 'other' && customReasonText ? customReasonText : reason.subtext}
                      </AppText>
                    </View>
                  </View>
                  <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                    {isSelected && <View style={styles.radioInnerSelected} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.noteSection}>
            <View style={styles.noteHeaderRow}>
              <NoteSvg width={18} height={18} color={theme.colors.dark} style={{ marginRight: 6 }} />
              <AppText style={styles.noteTitle}>Additional Note (Optional)</AppText>
            </View>
            <AppText style={styles.noteSubtitle}>You can add a brief message for your counselor.</AppText>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.noteInput}
                placeholder="e.g. I am unwell, will reschedule soon..."
                placeholderTextColor={theme.colors.gray}
                multiline
                maxLength={100}
                value={additionalNote}
                onChangeText={setAdditionalNote}
              />
              <AppText style={styles.counterText}>{additionalNote.length}/100</AppText>
            </View>
          </View>
        </FormContainer>
      </View>

      <OtherReasonModal
        visible={showOtherModal}
        onClose={() => setShowOtherModal(false)}
        onSave={handleSaveOtherReason}
        initialReason={customReasonText}
      />

      <CancelNotAllowedModal
        visible={showNotAllowedModal}
        onClose={() => {
          setShowNotAllowedModal(false);
          navigation.goBack();
        }}
      />
    </ScreenWrapper>
  );
};
