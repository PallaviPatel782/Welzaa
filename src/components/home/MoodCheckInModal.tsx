import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { AppFastImage } from '../common';
import { theme } from '../../config/theme';
import CloseIconSvg from '../../assets/icons/closeIcon.svg';
import {
  getMoodGif,
  getMoodEmoji,
} from '../../assets/moodtype';
import {
  useMoodOptionsQuery,
  useTodayMoodQuery,
  useLogMoodMutation,
} from '../../hooks';
import { MoodOptionItem, LogMoodPayload } from '../../types/api/moodTypes';
import { ActivityIndicator } from 'react-native';

export interface MoodLogData {
  mood: string;
  feelings?: string[];
  customFeeling?: string;
  reason?: string;
  note?: string;
}

const { width } = Dimensions.get('window');
const CIRCLE_RADIUS = Math.min((width - 130) / 2, 96);

interface MoodCheckInModalProps {
  visible: boolean;
  onClose: () => void;
  onMoodLogged?: (data: MoodLogData) => void;
}

export const MoodCheckInModal: React.FC<MoodCheckInModalProps> = ({
  visible,
  onClose,
  onMoodLogged,
}) => {
  const optionsQuery = useMoodOptionsQuery();
  const todayQuery = useTodayMoodQuery();
  const logMoodMutation = useLogMoodMutation();

  const moodOptionsList: MoodOptionItem[] = useMemo(() => {
    const backendOptions = optionsQuery.data?.data?.moodOptions;
    if (backendOptions && backendOptions.length > 0) {
      return backendOptions;
    }
    const backendKeys = optionsQuery.data?.data?.moods;
    if (backendKeys && backendKeys.length > 0) {
      return backendKeys.map(k => ({
        key: k.toLowerCase(),
        label: k.charAt(0).toUpperCase() + k.slice(1),
        emoji: getMoodEmoji(k),
        description: '',
        feelings: [],
      }));
    }
    return [];
  }, [optionsQuery.data?.data]);

  const reasonOptions: string[] = useMemo(() => {
    const backendReasons = optionsQuery.data?.data?.reasons;
    return backendReasons && backendReasons.length > 0 ? backendReasons : [];
  }, [optionsQuery.data?.data?.reasons]);

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  const [selectedMoodKey, setSelectedMoodKey] = useState<string>(
    moodOptionsList[0]?.key || '',
  );
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [customFeeling, setCustomFeeling] = useState<string>('');
  const [selectedReason, setSelectedReason] = useState<string>(
    reasonOptions[0] || '',
  );
  const [otherReasonText, setOtherReasonText] = useState<string>('');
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

  const todayEntry = todayQuery.data?.data;

  useEffect(() => {
    if (visible) {
      setCurrentStep(1);
      if (todayEntry?.mood) {
        setSelectedMoodKey(todayEntry.mood.toLowerCase());
        setSelectedFeelings(todayEntry.feelings || []);
        setCustomFeeling(todayEntry.customFeeling || '');
        setSelectedReason(todayEntry.reason || reasonOptions[0] || '');
        setOtherReasonText(todayEntry.note || '');
      } else {
        setSelectedMoodKey(moodOptionsList[0]?.key || '');
        setSelectedFeelings([]);
        setCustomFeeling('');
        setSelectedReason(reasonOptions[0] || '');
        setOtherReasonText('');
      }
    }
  }, [visible, todayEntry, moodOptionsList, reasonOptions]);

  const activeMoodOption = useMemo<MoodOptionItem | null>(() => {
    if (moodOptionsList.length === 0) return null;
    return (
      moodOptionsList.find(
        m => m.key.toLowerCase() === selectedMoodKey.toLowerCase(),
      ) ||
      moodOptionsList[0] ||
      null
    );
  }, [moodOptionsList, selectedMoodKey]);

  const isFinishDisabled = logMoodMutation.isPending;

  const handleSelectMood = (moodKey: string) => {
    if (moodKey.toLowerCase() !== selectedMoodKey.toLowerCase()) {
      setSelectedMoodKey(moodKey.toLowerCase());
      setSelectedFeelings([]);
    }
  };

  const handleToggleFeeling = (feeling: string) => {
    if (selectedFeelings.includes(feeling)) {
      setSelectedFeelings(selectedFeelings.filter(f => f !== feeling));
    } else {
      setSelectedFeelings([...selectedFeelings, feeling]);
    }
  };

  const handleLogPress = () => {
    setCurrentStep(2);
  };

  const handleFinish = async () => {
    const payload: LogMoodPayload = {
      mood: selectedMoodKey,
      feelings: selectedFeelings.length > 0 ? selectedFeelings : undefined,
      customFeeling: customFeeling.trim()
        ? customFeeling.trim().slice(0, 100)
        : undefined,
      reason: selectedReason ? selectedReason.slice(0, 100) : undefined,
      note: otherReasonText.trim()
        ? otherReasonText.trim().slice(0, 300)
        : undefined,
    };

    try {
      await logMoodMutation.mutateAsync(payload);
      if (onMoodLogged) {
        onMoodLogged(payload);
      }
      setCurrentStep(3);
    } catch {}
  };

  const handleModalClose = () => {
    setCurrentStep(1);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleModalClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleModalClose}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoidingContainer}
        >
          <View
            style={[
              styles.cardContainer,
              Platform.OS === 'android' &&
                androidKeyboardHeight > 0 && {
                  marginBottom: Math.min(androidKeyboardHeight, 140),
                },
            ]}
          >
            <TouchableOpacity
              style={styles.closeButton}
              activeOpacity={0.7}
              onPress={handleModalClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <CloseIconSvg width={12} height={12} />
            </TouchableOpacity>

            <View style={styles.decorTopLeft} />
            <View style={styles.decorTopRight} />
            <View style={styles.decorMidRight} />
            <View style={styles.decorBottomLeft} />
            <View style={styles.decorSmallDot} />

            {currentStep === 1 && (
              <View style={styles.contentWrapper}>
                <Text style={styles.title}>Mood Check-in</Text>
                <Text style={styles.subtitle}>How are you feeling today?</Text>

                {optionsQuery.isLoading && moodOptionsList.length === 0 ? (
                  <View style={styles.radialContainer}>
                    <ActivityIndicator size="large" color={theme.colors.purple} />
                  </View>
                ) : moodOptionsList.length === 0 ? (
                  <View style={styles.radialContainer}>
                    <Text style={styles.emptyStateMessage}>
                      Unable to load mood options.
                    </Text>
                    <TouchableOpacity
                      style={styles.actionButton}
                      activeOpacity={0.85}
                      onPress={() => optionsQuery.refetch()}
                    >
                      <Text style={styles.actionButtonText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    <View style={styles.radialContainer}>
                      {moodOptionsList.map((mood, index) => {
                        const angle =
                          (index * 2 * Math.PI) / moodOptionsList.length -
                          Math.PI / 2;
                        const x = CIRCLE_RADIUS * Math.cos(angle);
                        const y = CIRCLE_RADIUS * Math.sin(angle);
                        const isSelected =
                          selectedMoodKey.toLowerCase() === mood.key.toLowerCase();
                        const isBoostedMood =
                          mood.key.toLowerCase() === 'connected' ||
                          mood.key.toLowerCase() === 'anxious';

                        return (
                          <TouchableOpacity
                            key={mood.key}
                            style={[
                              styles.emojiTouch,
                              {
                                transform: [{ translateX: x }, { translateY: y }],
                              },
                            ]}
                            activeOpacity={0.8}
                            onPress={() => handleSelectMood(mood.key)}
                          >
                            <AppFastImage
                              source={getMoodGif(mood.key)}
                              style={[
                                styles.gifImage,
                                isSelected && styles.selectedGifImage,
                                isBoostedMood &&
                                  (isSelected
                                    ? styles.boostedSelectedGifImage
                                    : styles.boostedGifImage),
                              ]}
                            />
                          </TouchableOpacity>
                        );
                      })}

                      <View style={styles.centerLabelWrapper}>
                        <Text style={styles.centerLabelText}>
                          {activeMoodOption?.label || activeMoodOption?.key || ''}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.actionButton}
                      activeOpacity={0.85}
                      onPress={handleLogPress}
                    >
                      <Text style={styles.actionButtonText}>Log</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}

            {currentStep === 2 && activeMoodOption && (
              <View style={styles.step2Container}>
                <ScrollView
                  style={styles.step2Scroll}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.step2ScrollContent}
                  bounces={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.contentWrapper}>
                    <Text style={styles.loggedSuccessHeading}>
                      Mood Logged!
                    </Text>

                    <View style={styles.loggedEmojiWrapper}>
                      <AppFastImage
                        source={getMoodGif(activeMoodOption.key)}
                        style={[
                          styles.loggedGifImage,
                          (activeMoodOption.key.toLowerCase() === 'connected' ||
                            activeMoodOption.key.toLowerCase() === 'anxious') &&
                            styles.boostedLoggedGifImage,
                        ]}
                      />
                    </View>

                    <Text style={styles.loggedMoodTitle}>
                      {activeMoodOption.label || activeMoodOption.key}
                    </Text>

                    {activeMoodOption.feelings &&
                      activeMoodOption.feelings.length > 0 && (
                        <View style={styles.feelingsSection}>
                          <Text style={styles.fieldSectionLabel}>
                            How would you describe it? (Optional)
                          </Text>
                          <View style={styles.feelingsChipsRow}>
                            {activeMoodOption.feelings.map(feeling => {
                              const isFeelingSelected =
                                selectedFeelings.includes(feeling);
                              return (
                                <TouchableOpacity
                                  key={feeling}
                                  style={[
                                    styles.feelingChip,
                                    isFeelingSelected &&
                                      styles.feelingChipSelected,
                                  ]}
                                  activeOpacity={0.8}
                                  onPress={() => handleToggleFeeling(feeling)}
                                >
                                  <Text
                                    style={[
                                      styles.feelingChipText,
                                      isFeelingSelected &&
                                        styles.feelingChipTextSelected,
                                    ]}
                                  >
                                    {isFeelingSelected ? '✓ ' : ''}
                                    {feeling}
                                  </Text>
                                </TouchableOpacity>
                              );
                            })}
                          </View>

                          <View style={styles.customFeelingSection}>
                            <Text style={styles.customFeelingLabel}>
                              Something else (in your own words)
                            </Text>
                            <TextInput
                              style={styles.customFeelingInput}
                              placeholder="e.g. Exam tomorrow, work deadline..."
                              placeholderTextColor={theme.colors.gray}
                              value={customFeeling}
                              onChangeText={setCustomFeeling}
                              maxLength={100}
                            />
                            <Text style={styles.charCountText}>
                              {customFeeling.length}/100
                            </Text>
                          </View>
                        </View>
                      )}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      styles.okayButton,
                      isFinishDisabled && styles.actionButtonDisabled,
                    ]}
                    activeOpacity={0.85}
                    disabled={isFinishDisabled}
                    onPress={handleFinish}
                  >
                    <Text style={styles.actionButtonText}>
                      {logMoodMutation.isPending ? 'Saving...' : 'Okay'}
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            )}

            {currentStep === 3 && activeMoodOption && (
              <View style={styles.step3Container}>
                <View style={styles.step3EmojiWrapper}>
                  <AppFastImage
                    source={getMoodGif(activeMoodOption.key)}
                    style={styles.step3GifImage}
                  />
                </View>

                <Text style={styles.step3MoodTitle}>
                  {activeMoodOption.label || activeMoodOption.key}
                </Text>

                <Text style={styles.step3Heading}>Mood Logged!</Text>

                <Text style={styles.step3Message}>
                  Mood saved! You’re showing up for yourself. Check in again
                  tomorrow to continue your journey.
                </Text>

                <TouchableOpacity
                  style={[styles.actionButton, styles.okayButton]}
                  activeOpacity={0.85}
                  onPress={handleModalClose}
                >
                  <Text style={styles.actionButtonText}>Okay</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  keyboardAvoidingContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContainer: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '100%',
    backgroundColor: theme.colors.softCream,
    borderRadius: 28,
    paddingTop: 22,
    paddingBottom: 24,
    paddingHorizontal: 20,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.colors.blackAlpha05,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decorTopLeft: {
    position: 'absolute',
    top: -20,
    left: -20,
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: theme.colors.moodBlushAlpha45,
  },
  decorTopRight: {
    position: 'absolute',
    top: -15,
    right: -15,
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: theme.colors.moodSkyAlpha50,
  },
  decorMidRight: {
    position: 'absolute',
    top: 140,
    right: -25,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.moodCreamAlpha60,
  },
  decorBottomLeft: {
    position: 'absolute',
    bottom: 70,
    left: -25,
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: theme.colors.moodLavenderAlpha45,
  },
  decorSmallDot: {
    position: 'absolute',
    top: 175,
    left: 18,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: theme.colors.moodBlushAlpha65,
  },
  contentWrapper: {
    width: '100%',
    alignItems: 'center',
    zIndex: 1,
  },
  title: {
    fontFamily: theme.fonts.bold,
    fontSize: 21,
    color: theme.colors.black,
    marginBottom: 3,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 13.5,
    color: theme.colors.gray,
    marginBottom: 10,
    textAlign: 'center',
  },
  radialContainer: {
    width: CIRCLE_RADIUS * 2 + 76,
    height: CIRCLE_RADIUS * 2 + 68,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 2,
  },
  emojiTouch: {
    position: 'absolute',
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gifImage: {
    width: 44,
    height: 44,
  },
  selectedGifImage: {
    width: 58,
    height: 58,
  },
  connectedGifImage: {
    width: 52,
    height: 52,
  },
  connectedSelectedGifImage: {
    width: 68,
    height: 68,
  },
  connectedLoggedGifImage: {
    width: 86,
    height: 86,
  },
  boostedGifImage: {
    width: 52,
    height: 52,
  },
  boostedSelectedGifImage: {
    width: 68,
    height: 68,
  },
  boostedLoggedGifImage: {
    width: 86,
    height: 86,
  },
  centerLabelWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: 130,
  },
  centerLabelText: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: theme.colors.black,
    textAlign: 'center',
  },
  actionButton: {
    backgroundColor: theme.colors.purple,
    width: '88%',
    paddingVertical: 13,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 2,
    shadowColor: theme.colors.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  okayButton: {
    width: '88%',
    marginTop: 14,
    marginBottom: 2,
  },
  actionButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.white,
  },
  actionButtonDisabled: {
    opacity: 0.5,
    backgroundColor: theme.colors.gray,
    shadowOpacity: 0,
    elevation: 0,
  },
  step2Container: {
    width: '100%',
    alignItems: 'center',
  },
  step2Scroll: {
    width: '100%',
    maxHeight: 410,
  },
  step2ScrollContent: {
    alignItems: 'center',
    paddingBottom: 6,
    width: '100%',
  },
  loggedSuccessHeading: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    color: theme.colors.black,
    marginBottom: 10,
    textAlign: 'center',
  },
  loggedEmojiWrapper: {
    width: 52,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  loggedGifImage: {
    width: 52,
    height: 52,
  },
  loggedMoodTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.black,
    marginBottom: 14,
  },
  feelingsSection: {
    width: '100%',
    paddingHorizontal: 4,
    marginBottom: 14,
  },
  fieldSectionLabel: {
    fontFamily: theme.fonts.semibold,
    fontSize: 13,
    color: theme.colors.black,
    marginBottom: 8,
    textAlign: 'left',
  },
  feelingsChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  feelingChip: {
    backgroundColor: theme.colors.white,
    borderWidth: 1.5,
    borderColor: theme.colors.dividerNeutral,
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 13,
  },
  feelingChipSelected: {
    backgroundColor: theme.colors.cardLavenderTint,
    borderColor: theme.colors.purple,
  },
  feelingChipText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12.5,
    color: theme.colors.darkText,
  },
  feelingChipTextSelected: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.purple,
  },
  customFeelingSection: {
    marginTop: 4,
  },
  customFeelingLabel: {
    fontFamily: theme.fonts.semibold,
    fontSize: 12,
    color: theme.colors.darkText,
    marginBottom: 4,
  },
  customFeelingInput: {
    backgroundColor: theme.colors.white,
    borderWidth: 1.5,
    borderColor: theme.colors.dividerNeutral,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.black,
  },
  reasonSection: {
    width: '100%',
    paddingHorizontal: 4,
  },
  reasonTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.black,
    marginBottom: 4,
    textAlign: 'left',
  },
  reasonSubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.gray,
    marginBottom: 14,
    textAlign: 'left',
  },
  optionsList: {
    width: '100%',
    gap: 10,
  },
  optionPill: {
    width: '100%',
    backgroundColor: theme.colors.white,
    borderWidth: 1.5,
    borderColor: theme.colors.dividerNeutral,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  optionPillSelected: {
    borderColor: theme.colors.purple,
    backgroundColor: theme.colors.cardLavenderTint,
  },
  optionText: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.darkText,
  },
  optionTextSelected: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.purple,
  },
  otherInputContainer: {
    width: '100%',
    marginTop: 12,
  },
  otherInputLabel: {
    fontFamily: theme.fonts.semibold,
    fontSize: 13,
    color: theme.colors.black,
    marginBottom: 6,
  },
  requiredAsterisk: {
    color: theme.colors.red,
  },
  otherTextInput: {
    width: '100%',
    minHeight: 74,
    maxHeight: 110,
    backgroundColor: theme.colors.white,
    borderWidth: 1.5,
    borderColor: theme.colors.purple,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: theme.fonts.medium,
    fontSize: 13.5,
    color: theme.colors.black,
  },
  charCountText: {
    alignSelf: 'flex-end',
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: theme.colors.gray,
    marginTop: 4,
  },
  step3Container: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  step3EmojiWrapper: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  step3GifImage: {
    width: 58,
    height: 58,
  },
  step3MoodTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.black,
    marginBottom: 16,
  },
  step3Heading: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    color: theme.colors.black,
    marginBottom: 10,
    textAlign: 'center',
  },
  step3Message: {
    fontFamily: theme.fonts.regular,
    fontSize: 13.5,
    color: theme.colors.gray,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  emptyStateMessage: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.gray,
    textAlign: 'center',
    marginBottom: 14,
  },
});
