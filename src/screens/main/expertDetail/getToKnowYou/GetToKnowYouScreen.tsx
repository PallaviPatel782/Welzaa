import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import {
  AppHeader,
  AppText,
  AppButton,
  AppGradientBackground,
  VerifiedBadge,
  ExpertAvatar,
} from '../../../../components/common';
import { theme } from '../../../../config/theme';
import ArrowLeftSvg from '../../../../assets/icons/backArrow.svg';
import HeartSvg from '../../../../assets/icons/heart.svg';
import FamilySvg from '../../../../assets/icons/family.svg';
import HeartbreakSvg from '../../../../assets/icons/heartbreak.svg';
import CompassSvg from '../../../../assets/icons/compass.svg';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import ShieldCheckIconSvg from '../../../../assets/icons/shieldCheckIcon.svg';
import InfoIconSvg from '../../../../assets/icons/infoIcon.svg';
import {
  useBookingQuestionsQuery,
  useBookingAnswersQuery,
  useSaveBookingAnswersMutation,
  useExpertCategoriesQuery,
} from '../../../../hooks';
import { resolveCategoryId, resolveCategoryLabel } from '../../../../utils/categoryHelper';
import { getErrorMessage, showApiToast } from '../../../../utils/error';
import { styles } from './styles';

export const getQuestionOptionIcon = (
  optText: string,
  questionText?: string,
  optIndex?: number,
): React.FC<any> => {
  const t = (optText || '').toLowerCase().trim();
  const q = (questionText || '').toLowerCase().trim();

  if (t.includes('committed') || t.includes('dating') || t.includes('relationship')) {
    return HeartSvg;
  }
  if (t.includes('married') || t.includes('civil') || t.includes('partner') || t.includes('family')) {
    return FamilySvg;
  }
  if (t.includes('breakup') || t.includes('separation') || t.includes('divorce') || t.includes('heartbreak')) {
    return HeartbreakSvg;
  }
  if (t.includes('single') || t.includes('exploring') || t.includes('compass') || t.includes('pattern')) {
    return CompassSvg;
  }

  if (
    t.includes('day') ||
    t.includes('week') ||
    t.includes('month') ||
    t.includes('year') ||
    t.includes('hour') ||
    q.includes('how long') ||
    q.includes('duration')
  ) {
    return ClockIconSvg;
  }

  if (t.includes('always') || t.includes('often') || t.includes('sometimes') || t.includes('rarely') || t.includes('never')) {
    return CalendarIconSvg;
  }

  if (t.includes('symptom') || t.includes('condition') || t.includes('diabetes')) {
    return ShieldCheckIconSvg;
  }
  if (t.includes('medicine') || t.includes('drug') || t.includes('allerg')) {
    return InfoIconSvg;
  }

  if (q.includes('relationship') || q.includes('status')) {
    const defaultRelIcons = [HeartSvg, FamilySvg, HeartbreakSvg, CompassSvg];
    if (typeof optIndex === 'number' && defaultRelIcons[optIndex]) {
      return defaultRelIcons[optIndex];
    }
  }

  return HeartSvg;
};

export const resolveQuestionSubtitle = (qText: string, existingSubtitle?: string): string => {
  if (existingSubtitle && existingSubtitle.trim().length > 0) {
    return existingSubtitle.trim();
  }
  const lower = (qText || '').toLowerCase();
  if (lower.includes('relationship status')) {
    return 'Helps customize our clinical perspective and pacing';
  }
  if (lower.includes('primary area') || lower.includes('explore')) {
    return 'Identify the main focus for your upcoming session';
  }
  if (lower.includes('disagreements') || lower.includes('conflicts')) {
    return 'Helps understand the emotional frequency and patterns';
  }
  if (lower.includes('triggers')) {
    return 'Understand common sources of tension and friction';
  }
  if (lower.includes('tried anything before')) {
    return 'Gives context to your prior journey and support systems';
  }
  if (lower.includes('main reason') || lower.includes('brings you')) {
    return 'Select the primary concern that describes how you are feeling';
  }
  if (lower.includes('how long')) {
    return 'Helps gauge whether this is acute or ongoing';
  }
  return '';
};

export interface QuestionData {
  id: string | number;
  questionId?: string;
  question: string;
  subtitle?: string;
  isMultiSelect?: boolean;
  options: {
    id: string;
    IconComponent?: React.FC<any>;
    title: string;
    subtitle?: string;
  }[];
}

export const GetToKnowYouScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const expert = useMemo(
    () => route.params?.expert || { name: '' },
    [route.params?.expert],
  );
  const bookingData = useMemo(
    () => route.params?.bookingData || {},
    [route.params?.bookingData],
  );
  const bookingStatus = String(bookingData?.status || '').toLowerCase().trim();
  const isClosedSession =
    bookingStatus === 'completed' ||
    bookingStatus === 'ended' ||
    bookingStatus === 'finished' ||
    bookingStatus === 'closed' ||
    bookingStatus === 'cancelled' ||
    bookingStatus === 'canceled' ||
    bookingStatus === 'missed';
  const isViewMode =
    Boolean(route.params?.isViewMode || route.params?.isQuestionnaireCompleted || isClosedSession);

  const bookingId: string =
    bookingData?.id ||
    bookingData?._id ||
    bookingData?.bookingId ||
    route.params?.bookingId ||
    route.params?.sessionId ||
    route.params?.id ||
    '';

  const { data: categoriesResponse } = useExpertCategoriesQuery();

  const cleanCategoryId = useMemo(() => {
    const directCandidate =
      (typeof route.params?.categoryId === 'string' ? route.params.categoryId : undefined) ||
      (typeof bookingData?.categoryId === 'string' ? bookingData.categoryId : undefined) ||
      (typeof bookingData?.category === 'object' ? bookingData?.category?.id || bookingData?.category?._id : undefined) ||
      (typeof route.params?.category === 'object' ? route.params?.category?.id || route.params?.category?._id : undefined);

    if (directCandidate && /^[0-9a-fA-F]{24}$/.test(directCandidate.trim())) {
      return directCandidate.trim();
    }

    const rawCategory =
      (typeof bookingData?.category === 'string' ? bookingData.category : undefined) ||
      (typeof route.params?.category === 'string' ? route.params.category : undefined) ||
      (typeof bookingData?.concernId === 'string' ? bookingData.concernId : undefined);

    return resolveCategoryId(
      rawCategory,
      expert,
      categoriesResponse?.data,
    );
  }, [
    route.params?.categoryId,
    route.params?.category,
    bookingData?.categoryId,
    bookingData?.category,
    bookingData?.concernId,
    expert,
    categoriesResponse?.data,
  ]);

  const resolvedCategoryLabel = useMemo(() => {
    const rawCategory =
      (typeof bookingData?.category === 'string' ? bookingData.category : undefined) ||
      (typeof route.params?.category === 'string' ? route.params.category : undefined) ||
      (typeof bookingData?.concernId === 'string' ? bookingData.concernId : undefined);

    return resolveCategoryLabel(
      rawCategory,
      expert,
      categoriesResponse?.data,
    );
  }, [
    bookingData?.category,
    route.params?.category,
    bookingData?.concernId,
    expert,
    categoriesResponse?.data,
  ]);

  const questionsQueryParams = useMemo(() => {
    return {
      bookingId: bookingId || undefined,
      categoryId: cleanCategoryId || undefined,
      category: resolvedCategoryLabel,
    };
  }, [bookingId, cleanCategoryId, resolvedCategoryLabel]);

  const { data: questionsResponse, isLoading: isQuestionsLoading, isError: isQuestionsError } = useBookingQuestionsQuery(
    questionsQueryParams,
  );

  const { data: savedAnswersResponse } = useBookingAnswersQuery(
    bookingId || undefined,
  );

  const saveAnswersMutation = useSaveBookingAnswersMutation();

  const passedQuestionSet = route.params?.questionSet;

  useEffect(() => {
    if (
      !isQuestionsLoading &&
      (questionsResponse?.data === null || isQuestionsError) &&
      !passedQuestionSet &&
      !isViewMode
    ) {
      navigation.replace('SessionBooked', {
        expert,
        bookingData,
        categoryId: cleanCategoryId,
      });
    }
  }, [
    questionsResponse,
    isQuestionsLoading,
    isQuestionsError,
    passedQuestionSet,
    isViewMode,
    navigation,
    expert,
    bookingData,
    cleanCategoryId,
  ]);

  const dynamicQuestions: QuestionData[] = useMemo(() => {
    const rawSet = questionsResponse?.data || passedQuestionSet;
    if (rawSet && Array.isArray(rawSet.questions) && rawSet.questions.length > 0) {
      return rawSet.questions.map((q: any, idx: number) => {
        const qId = String(q._id || q.id || `q_${idx}`);
        const qTitle = q.text || q.question || q.title || `Question ${idx + 1}`;
        const qSubtitle = resolveQuestionSubtitle(qTitle, q.subtitle || q.description || q.helpText);
        return {
          id: qId,
          questionId: qId,
          question: qTitle,
          subtitle: qSubtitle,
          isMultiSelect: q.type === 'multi' || q.type === 'multiple',
          options: (q.options || []).map((opt: any, optIdx: number) => {
            const optText =
              typeof opt === 'string'
                ? opt
                : (opt.title || opt.text || opt.label || opt.value || `Option ${optIdx + 1}`);
            return {
              id: optText,
              title: optText,
              subtitle: typeof opt === 'object' ? opt.subtitle : undefined,
              IconComponent: getQuestionOptionIcon(optText, qTitle, optIdx),
            };
          }),
        };
      });
    }
    return [];
  }, [questionsResponse, passedQuestionSet]);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string[]>>({});
  const [isConfirmationModalVisible, setIsConfirmationModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const rawAnswers =
      (savedAnswersResponse?.data as any)?.answers ||
      (Array.isArray(savedAnswersResponse?.data) ? savedAnswersResponse.data : null);

    if (Array.isArray(rawAnswers) && rawAnswers.length > 0) {
      const populated: Record<string, string[]> = {};

      rawAnswers.forEach((ans: any, ansIdx: number) => {
        const selectedList: string[] = [];
        if (typeof ans.selectedOption === 'string' && ans.selectedOption.trim()) {
          selectedList.push(ans.selectedOption.trim());
        }
        if (Array.isArray(ans.selectedOptions)) {
          ans.selectedOptions.forEach((o: any) => {
            if (typeof o === 'string' && o.trim() && !selectedList.includes(o.trim())) {
              selectedList.push(o.trim());
            }
          });
        }
        if (Array.isArray(ans.selected)) {
          ans.selected.forEach((o: any) => {
            if (typeof o === 'string' && o.trim() && !selectedList.includes(o.trim())) {
              selectedList.push(o.trim());
            }
          });
        }

        if (selectedList.length > 0) {
          if (ans.questionId) {
            populated[String(ans.questionId)] = selectedList;
          }
          if (ans._id) {
            populated[String(ans._id)] = selectedList;
          }
          if (ans.question) {
            populated[String(ans.question).trim().toLowerCase()] = selectedList;
          }

          dynamicQuestions.forEach((dq, dqIdx) => {
            const dqText = String(dq.question || '').trim().toLowerCase();
            const ansText = String(ans.question || '').trim().toLowerCase();
            if (
              dqText === ansText ||
              dq.id === ans._id ||
              dq.questionId === ans.questionId ||
              (ansIdx === dqIdx && !ans.questionId)
            ) {
              populated[String(dq.id)] = selectedList;
              if (dq.questionId) populated[String(dq.questionId)] = selectedList;
            }
          });
        }
      });

      setSelectedAnswers((prev) => ({ ...prev, ...populated }));
    }
  }, [savedAnswersResponse, dynamicQuestions]);

  const isQuestionsEmpty =
    !isQuestionsLoading && dynamicQuestions.length === 0;

  const rawAnswersList = useMemo(() => {
    const list =
      (savedAnswersResponse?.data as any)?.answers ||
      (Array.isArray(savedAnswersResponse?.data) ? savedAnswersResponse.data : null);
    return Array.isArray(list) ? list : [];
  }, [savedAnswersResponse]);

  const totalQuestions = dynamicQuestions.length;
  const currentQuestion = dynamicQuestions[currentStepIndex] || dynamicQuestions[0];
  const progressPercent = totalQuestions > 0 ? Math.round(((currentStepIndex + 1) / totalQuestions) * 100) : 0;

  const currentKey = String(currentQuestion?.questionId || currentQuestion?.id || '');
  const currentTextKey = String(currentQuestion?.question || '').trim().toLowerCase();

  const directAnswerForStep = useMemo(() => {
    if (!rawAnswersList || rawAnswersList.length === 0) return [];
    const ansByIndex = rawAnswersList[currentStepIndex];
    const res: string[] = [];
    if (ansByIndex) {
      if (typeof ansByIndex.selectedOption === 'string' && ansByIndex.selectedOption.trim()) {
        res.push(ansByIndex.selectedOption.trim());
      }
      if (Array.isArray(ansByIndex.selectedOptions)) {
        ansByIndex.selectedOptions.forEach((o: any) => {
          if (typeof o === 'string' && o.trim() && !res.includes(o.trim())) res.push(o.trim());
        });
      }
      if (Array.isArray(ansByIndex.selected)) {
        ansByIndex.selected.forEach((o: any) => {
          if (typeof o === 'string' && o.trim() && !res.includes(o.trim())) res.push(o.trim());
        });
      }
    }
    return res;
  }, [rawAnswersList, currentStepIndex]);

  const currentSelectedIds = useMemo(() => {
    const fromMap =
      selectedAnswers[currentKey] ||
      selectedAnswers[currentTextKey] ||
      [];
    if (fromMap.length > 0) return fromMap;
    if (directAnswerForStep.length > 0) return directAnswerForStep;
    return [];
  }, [selectedAnswers, currentKey, currentTextKey, directAnswerForStep]);

  const isOptionSelected = (option: { id: string; title: string }): boolean => {
    const optTitle = String(option.title || '').trim().toLowerCase();
    const optId = String(option.id || '').trim().toLowerCase();

    if (
      currentSelectedIds.some((sel) => {
        const s = String(sel || '').trim().toLowerCase();
        return (
          s === optId ||
          s === optTitle ||
          (s.length > 0 && (optTitle.includes(s) || s.includes(optTitle)))
        );
      })
    ) {
      return true;
    }

    if (Array.isArray(rawAnswersList) && rawAnswersList.length > 0) {
      const qText = String(currentQuestion?.question || '').trim().toLowerCase();

      const matchedAns =
        rawAnswersList.find((a: any) => {
          const aText = String(a?.question || '').trim().toLowerCase();
          return aText === qText || (aText.length > 0 && (qText.includes(aText) || aText.includes(qText)));
        }) || rawAnswersList[currentStepIndex];

      if (matchedAns) {
        const selOpt = String(matchedAns.selectedOption || '').trim().toLowerCase();
        if (
          selOpt &&
          (selOpt === optTitle ||
            selOpt === optId ||
            optTitle.includes(selOpt) ||
            selOpt.includes(optTitle))
        ) {
          return true;
        }

        if (Array.isArray(matchedAns.selectedOptions)) {
          if (
            matchedAns.selectedOptions.some((o: any) => {
              const s = String(o || '').trim().toLowerCase();
              return (
                s === optTitle ||
                s === optId ||
                (s.length > 0 && (optTitle.includes(s) || s.includes(optTitle)))
              );
            })
          ) {
            return true;
          }
        }

        if (Array.isArray(matchedAns.selected)) {
          if (
            matchedAns.selected.some((o: any) => {
              const s = String(o || '').trim().toLowerCase();
              return (
                s === optTitle ||
                s === optId ||
                (s.length > 0 && (optTitle.includes(s) || s.includes(optTitle)))
              );
            })
          ) {
            return true;
          }
        }
      }
    }

    return false;
  };

  const handleOptionSelect = (optionTitleOrId: string) => {
    if (isViewMode) return;

    setSelectedAnswers((prev) => {
      const current = prev[currentKey] || prev[currentTextKey] || [];
      if (currentQuestion?.isMultiSelect) {
        const exists = current.includes(optionTitleOrId);
        const next = exists
          ? current.filter((x) => x !== optionTitleOrId)
          : [...current, optionTitleOrId];
        return {
          ...prev,
          [currentKey]: next,
          [currentTextKey]: next,
          [String(currentQuestion?.id)]: next,
        };
      }
      return {
        ...prev,
        [currentKey]: [optionTitleOrId],
        [currentTextKey]: [optionTitleOrId],
        [String(currentQuestion?.id)]: [optionTitleOrId],
      };
    });

    if (!currentQuestion?.isMultiSelect && currentStepIndex < totalQuestions - 1) {
      setTimeout(() => {
        setCurrentStepIndex((prev) => prev + 1);
      }, 350);
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleNextOrSubmit = () => {
    if (currentStepIndex < totalQuestions - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      if (isViewMode) {
        navigation.navigate('SessionBooked', {
          expert,
          bookingData,
          isQuestionnaireCompleted: true,
        });
      } else {
        handleSubmit();
      }
    }
  };

  const buildFormattedAnswers = (answersMap: Record<string, string[]>) =>
    dynamicQuestions
      .map((q) => {
        const qId = String(q.questionId || q.id);
        const selected = answersMap[qId] || [];
        return {
          questionId: qId,
          selected: Array.isArray(selected) ? selected : [selected],
        };
      })
      .filter((item) => item.selected.length > 0);

  const navigateAfterSkipAll = () => {
    navigation.navigate('SessionBooked', {
      expert,
      bookingData,
      isQuestionnaireCompleted: false,
    });
  };

  const handleSubmit = async (overrideAnswersMap?: Record<string, string[]>) => {
    if (isSubmitting) return;

    const currentSetId = String(
      questionsResponse?.data?.id ||
        questionsResponse?.data?._id ||
        questionsResponse?.data?.setId ||
        passedQuestionSet?.id ||
        passedQuestionSet?._id ||
        passedQuestionSet?.setId ||
        '',
    );

    if (!bookingId) {
      showApiToast('error', 'Booking ID not found.');
      return;
    }

    const formattedAnswers = buildFormattedAnswers(
      overrideAnswersMap ?? selectedAnswers,
    );

    if (formattedAnswers.length === 0) {
      navigateAfterSkipAll();
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        answers: formattedAnswers,
      };
      if (currentSetId) {
        payload.setId = currentSetId;
      }
      const res = await saveAnswersMutation.mutateAsync({
        id: bookingId,
        payload,
      });

      setIsSubmitting(false);
      showApiToast('success', res?.message || 'Answers saved successfully!');
      setIsConfirmationModalVisible(true);
      setTimeout(() => {
        handleCloseModal();
      }, 2200);
    } catch (err: any) {
      setIsSubmitting(false);
      const msg = getErrorMessage(err);
      showApiToast('error', msg || 'Failed to save answers. Please try again.');
    }
  };

  const handleSkip = () => {
    if (isSubmitting) return;

    const nextAnswers = { ...selectedAnswers };
    if (currentKey) delete nextAnswers[currentKey];
    if (currentTextKey) delete nextAnswers[currentTextKey];
    if (currentQuestion?.id !== undefined) {
      delete nextAnswers[String(currentQuestion.id)];
    }
    setSelectedAnswers(nextAnswers);

    if (currentStepIndex < totalQuestions - 1) {
      setCurrentStepIndex((prev) => prev + 1);
      return;
    }

    const remainingAnswers = buildFormattedAnswers(nextAnswers);
    if (remainingAnswers.length > 0) {
      handleSubmit(nextAnswers);
    } else {
      navigateAfterSkipAll();
    }
  };

  const handleCloseModal = () => {
    setIsConfirmationModalVisible(false);
    navigation.navigate('SessionBooked', {
      expert,
      bookingData,
      isQuestionnaireCompleted: true,
    });
  };

  if (isQuestionsLoading) {
    return (
      <ScreenWrapper
        backgroundColor="transparent"
        edges={['top', 'left', 'right', 'bottom']}
        renderBackground={() => <AppGradientBackground />}
      >
        <AppHeader
          title="Get to Know You"
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={theme.colors.purple} />
        </View>
      </ScreenWrapper>
    );
  }

  if (isQuestionsEmpty) {
    return (
      <ScreenWrapper
        backgroundColor="transparent"
        edges={['top', 'left', 'right', 'bottom']}
        renderBackground={() => <AppGradientBackground />}
      >
        <AppHeader
          title="Get to Know You"
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.emptyContainer}>
          <AppText style={styles.emptyTitle}>No Questions Configured</AppText>
          <AppText style={styles.emptySubtitle}>
            A questionnaire has not been configured for this session yet. Your counselor will gather your details during the session.
          </AppText>
          <AppButton
            title="BACK TO SESSION"
            onPress={() =>
              navigation.navigate('SessionBooked', {
                expert,
                bookingData,
                isQuestionnaireCompleted: true,
              })
            }
            variant="primary"
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper
      backgroundColor="transparent"
      edges={['top', 'left', 'right', 'bottom']}
      renderBackground={() => <AppGradientBackground />}
    >
      <AppHeader
        title="Get to Know You"
        onBackPress={handlePrevious}
        backgroundColor="transparent"
        rightElement={
          !isViewMode ? (
            <TouchableOpacity
              style={styles.skipHeaderBtn}
              activeOpacity={0.75}
              onPress={handleSkip}
              disabled={isSubmitting}
            >
              <AppText style={styles.skipHeaderBtnText}>Skip</AppText>
            </TouchableOpacity>
          ) : undefined
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.progressCard}>
          <View style={styles.progressHeaderRow}>
            <AppText style={styles.progressLabel}>Progress</AppText>
            <AppText style={styles.progressStepText}>
              Question {currentStepIndex + 1} of {totalQuestions} ({progressPercent}%)
            </AppText>
          </View>

          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          </View>
        </View>

        <View style={styles.questionHeader}>
          <AppText style={styles.questionTitle}>{currentQuestion?.question}</AppText>
          {currentQuestion?.subtitle ? (
            <AppText style={styles.questionSubtitle}>{currentQuestion.subtitle}</AppText>
          ) : null}
        </View>

        <View style={styles.optionsList}>
          {currentQuestion?.options.map((option) => {
            const isSelected = isOptionSelected(option);

            const IconComp = option.IconComponent || HeartSvg;

            return (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionCard,
                  isSelected &&
                    (isViewMode
                      ? styles.optionCardSelectedViewMode
                      : styles.optionCardSelected),
                ]}
                activeOpacity={isViewMode ? 1 : 0.8}
                onPress={() => handleOptionSelect(option.title)}
              >
                <View style={styles.optionContentRow}>
                  <View
                    style={[
                      styles.iconWrapper,
                      isSelected &&
                        (isViewMode
                          ? styles.iconWrapperSelectedViewMode
                          : styles.iconWrapperSelected),
                    ]}
                  >
                    <IconComp width={20} height={20} />
                  </View>
                  <View style={styles.optionTextCol}>
                    <AppText
                      style={[
                        styles.optionTitle,
                        isSelected &&
                          (isViewMode
                            ? styles.optionTitleSelectedViewMode
                            : styles.optionTitleSelected),
                      ]}
                    >
                      {option.title}
                    </AppText>
                    {option.subtitle ? (
                      <AppText style={styles.optionSubtitle}>
                        {option.subtitle}
                      </AppText>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.previousBtn}
          activeOpacity={0.8}
          onPress={handlePrevious}
        >
          <ArrowLeftSvg width={14} height={14} color={theme.colors.navy} />
          <AppText style={styles.previousBtnText}>PREVIOUS</AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.submitBtn}
          activeOpacity={0.85}
          onPress={handleNextOrSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={theme.colors.white} />
          ) : (
            <AppText style={styles.submitBtnText}>
              {currentStepIndex === totalQuestions - 1 ? (isViewMode ? 'CLOSE' : 'SUBMIT') : 'NEXT'}
            </AppText>
          )}
        </TouchableOpacity>
      </View>

      <Modal
        visible={isConfirmationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationCard}>
            <TouchableOpacity
              style={styles.closeBtn}
              activeOpacity={0.7}
              onPress={handleCloseModal}
            >
              <AppText style={styles.closeBtnText}>✕</AppText>
            </TouchableOpacity>

            <View style={styles.topBadgeContainer}>
              <VerifiedBadge size={44} />
            </View>

            <AppText style={styles.confirmationTitle}>Answers Submitted</AppText>
            <AppText style={styles.confirmationSubtitle}>
              Your counselor has received your preferences and will prepare accordingly.
            </AppText>

            <View style={styles.modalDivider} />

            <View style={styles.modalDoctorRow}>
              <View style={styles.circularAvatarContainer}>
                <ExpertAvatar
                  uri={expert.profileImage}
                  name={expert.name}
                  width={60}
                  height={60}
                  borderRadius={30}
                />
              </View>

              <View style={styles.modalDoctorMeta}>
                <AppText style={styles.modalDoctorHeader}>Assigned Counselor</AppText>
                <AppText style={styles.modalDoctorName}>
                  {expert.name || 'Expert'}
                </AppText>
                {expert.categoryTag || expert.professionalTitle ? (
                  <AppText style={styles.modalDoctorSub}>
                    {expert.categoryTag || expert.professionalTitle}
                  </AppText>
                ) : null}
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};
