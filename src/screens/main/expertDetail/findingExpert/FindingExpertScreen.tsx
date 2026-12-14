import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText, AppGradientBackground } from '../../../../components/common';
import WelzaLoadingSvg from '../../../../assets/illustrations/welzaloading.svg';
import CheckIconSvg from '../../../../assets/icons/checkIcon.svg';
import {
  useSessionDetailPollingQuery,
  useBookingQuestionsQuery,
  useExpertCategoriesQuery,
} from '../../../../hooks';
import { resolveCategoryId, resolveCategoryLabel } from '../../../../utils/categoryHelper';
import { showAppAlert } from '../../../../utils/error';
import { theme } from '../../../../config/theme';
import { styles } from './styles';

export const FindingExpertScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const expert = useMemo(
    () => route.params?.expert || { name: 'Expert' },
    [route.params?.expert]
  );
  const bookingData = useMemo(
    () => route.params?.bookingData || {},
    [route.params?.bookingData]
  );

  const bookingId: string =
    bookingData?.id ||
    bookingData?._id ||
    bookingData?.bookingId ||
    '';

  const [timeLeft, setTimeLeft] = useState<number>(180);
  const [hasLapsed, setHasLapsed] = useState<boolean>(false);
  const [isResolved, setIsResolved] = useState<boolean>(false);

  const isPollingActive = Boolean(
    bookingId &&
    !hasLapsed &&
    !isResolved,
  );

  const { data: bookingDetailResponse } = useSessionDetailPollingQuery(
    bookingId,
    isPollingActive,
    3000,
  );

  const bookingDetail = bookingDetailResponse?.data;
  const timer = (bookingDetail as any)?.timer;
  const searchStatus = (
    bookingDetail?.searchStatus ||
    bookingDetail?.status ||
    'searching'
  ).toLowerCase();

  const searchProgress = bookingDetail?.searchProgress;
  const phase = timer?.phase || (searchStatus === 'accepted' || searchStatus === 'confirmed' ? 'join' : 'waiting_for_expert');
  const canJoin = bookingDetail?.canJoin === true;
  const joinMessage = bookingDetail?.joinMessage || '';

  useEffect(() => {
    const serverSeconds =
      timer?.secondsLeft ??
      bookingDetail?.secondsLeft ??
      searchProgress?.secondsLeft;
    if (typeof serverSeconds === 'number' && serverSeconds >= 0) {
      setTimeLeft(serverSeconds);
    }
  }, [timer?.secondsLeft, bookingDetail?.secondsLeft, searchProgress?.secondsLeft]);

  useEffect(() => {
    if (hasLapsed || isResolved) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setHasLapsed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [hasLapsed, isResolved]);

  useEffect(() => {
    if (hasLapsed) {
      showAppAlert(
        'No Expert Available',
        'No expert was available to accept your session request. Any deducted amount has been fully refunded to your Welzaa wallet.',
        [
          {
            text: 'OK',
            onPress: () =>
              navigation.reset({
                index: 0,
                routes: [{ name: 'Main' }],
              }),
          },
        ],
      );
    }
  }, [hasLapsed, navigation]);

  const { data: categoriesRes } = useExpertCategoriesQuery();

  const categoryId = useMemo(() => {
    const directCandidate =
      (typeof route.params?.categoryId === 'string' ? route.params.categoryId : undefined) ||
      (typeof bookingData?.categoryId === 'string' ? bookingData.categoryId : undefined) ||
      (typeof bookingDetail?.categoryId === 'string' ? bookingDetail.categoryId : undefined) ||
      (typeof bookingData?.category === 'object' ? bookingData?.category?.id || bookingData?.category?._id : undefined) ||
      (typeof (bookingDetail?.category as any) === 'object'
        ? (bookingDetail?.category as any)?.id || (bookingDetail?.category as any)?._id
        : undefined);

    if (directCandidate && /^[0-9a-fA-F]{24}$/.test(directCandidate.trim())) {
      return directCandidate.trim();
    }

    const rawCategory =
      (typeof bookingData?.category === 'string' ? bookingData.category : undefined) ||
      (typeof bookingDetail?.category === 'string' ? bookingDetail.category : undefined) ||
      (typeof route.params?.category === 'string' ? route.params.category : undefined);

    return resolveCategoryId(
      rawCategory,
      expert,
      categoriesRes?.data,
    );
  }, [
    route.params?.categoryId,
    route.params?.category,
    bookingData?.categoryId,
    bookingData?.category,
    bookingDetail?.categoryId,
    bookingDetail?.category,
    expert,
    categoriesRes?.data,
  ]);

  const resolvedCategoryLabel = useMemo(() => {
    const rawCategory =
      (typeof bookingData?.category === 'string' ? bookingData.category : undefined) ||
      (typeof bookingDetail?.category === 'string' ? bookingDetail.category : undefined) ||
      (typeof route.params?.category === 'string' ? route.params.category : undefined);

    return resolveCategoryLabel(
      rawCategory,
      expert,
      categoriesRes?.data,
    );
  }, [
    bookingData?.category,
    bookingDetail?.category,
    route.params?.category,
    expert,
    categoriesRes?.data,
  ]);

  const questionsQueryParams = useMemo(() => ({
    bookingId: bookingId || undefined,
    categoryId: categoryId || undefined,
    category: resolvedCategoryLabel,
  }), [bookingId, categoryId, resolvedCategoryLabel]);

  const { data: questionsRes } = useBookingQuestionsQuery(questionsQueryParams);
  const questionsSet = questionsRes?.data;

  useEffect(() => {
    if (isResolved) return;

    if (searchStatus === 'confirmed') {
      setIsResolved(true);
      const mergedBookingData = {
        ...bookingData,
        ...bookingDetail,
        categoryId: categoryId || bookingData?.categoryId || bookingDetail?.categoryId,
        expert: bookingDetail?.expert || expert,
      };
      navigation.replace('JoinSession', {
        session: mergedBookingData,
      });
    } else if (searchStatus === 'accepted') {
      setIsResolved(true);
      const mergedBookingData = {
        ...bookingData,
        ...bookingDetail,
        categoryId: categoryId || bookingData?.categoryId || bookingDetail?.categoryId,
        expert: bookingDetail?.expert || expert,
      };
      navigation.replace('SessionBooked', {
        expert: bookingDetail?.expert || expert,
        bookingData: mergedBookingData,
        categoryId: mergedBookingData.categoryId,
      });
    } else if (
      searchStatus === 'ended' ||
      searchStatus === 'cancelled' ||
      searchStatus === 'rejected' ||
      searchStatus === 'expired'
    ) {
      setIsResolved(true);
      setHasLapsed(true);
    } else if (
      phase === 'join' &&
      !canJoin &&
      (timeLeft <= 0 || searchStatus === 'missed')
    ) {
      setIsResolved(true);
      showAppAlert(
        'Session Not Attended',
        joinMessage || 'The 5-minute joining window has expired. The session has been marked as not attended.',
        [
          {
            text: 'View History',
            onPress: () => navigation.navigate('Session'),
          },
        ],
      );
    }
  }, [searchStatus, phase, canJoin, timeLeft, isResolved, bookingDetail, bookingData, expert, navigation, categoryId, joinMessage]);

  const handleLetExpertKnow = () => {
    if (questionsSet === null) {
      return;
    }
    navigation.navigate('GetToKnowYou', {
      expert,
      bookingData: {
        ...bookingData,
        ...bookingDetail,
        categoryId,
      },
      categoryId,
      questionSet: questionsSet,
    });
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const currentStep =
    typeof searchProgress?.step === 'number'
      ? searchProgress.step
      : (timeLeft > 120 ? 1 : timeLeft > 60 ? 2 : 3);

  const statusLabel =
    searchProgress?.label ||
    (searchStatus === 'searching'
      ? 'Matching with the best online counsellor...'
      : `Status: ${searchStatus}`);

  return (
    <ScreenWrapper
      backgroundColor="transparent"
      edges={['top', 'left', 'right', 'bottom']}
      renderBackground={() => <AppGradientBackground />}
    >
      <AppHeader
        title=""
        onBackPress={() => navigation.navigate('Main')}
        backgroundColor="transparent"
      />

      <View style={styles.container}>
        <AppText style={styles.mainTitle}>
          Request Sent,{'\n'}Waiting for Expert
        </AppText>
        <AppText style={styles.mainSubtitle}>
          Expert has {formattedTime} remaining to accept
        </AppText>

        <View style={styles.avatarGlowContainer}>
          <WelzaLoadingSvg width={180} height={180} />
        </View>

        <View style={styles.spinnerWrapper}>
          <ActivityIndicator size="large" color={theme.colors.successGreen} />
        </View>

        <AppText style={styles.waitingStatusText}>
          {statusLabel}
        </AppText>

        {questionsSet !== null && (
          <TouchableOpacity
            style={styles.letExpertKnowBtn}
            activeOpacity={0.85}
            onPress={handleLetExpertKnow}
          >
            <AppText style={styles.letExpertKnowText}>
              let Expert know about you  ≫
            </AppText>
          </TouchableOpacity>
        )}

        <View style={styles.stepperContainer}>
          <View style={styles.stepperRow}>
            <View style={styles.stepItem}>
              <View style={[styles.stepCircle, styles.stepCircleCompleted]}>
                <View style={styles.stepCircleInnerWhite}>
                  <CheckIconSvg width={11} height={11} stroke={theme.colors.vibrantGreen} strokeWidth={3.5} />
                </View>
              </View>
              <AppText style={styles.stepLabelCompleted}>
                Request{'\n'}Sent ✅
              </AppText>
            </View>

            <View style={[styles.stepLine, currentStep >= 2 ? styles.stepLineActive : styles.stepLineInactive]} />

            <View style={styles.stepItem}>
              {currentStep >= 2 ? (
                <View style={[styles.stepCircle, styles.stepCircleCompleted]}>
                  <View style={styles.stepCircleInnerWhite}>
                    <CheckIconSvg width={11} height={11} stroke={theme.colors.vibrantGreen} strokeWidth={3.5} />
                  </View>
                </View>
              ) : (
                <View style={[styles.stepCircle, styles.stepCircleInactive]}>
                  <AppText style={styles.stepNumberInactive}>2</AppText>
                </View>
              )}
              <AppText style={currentStep >= 2 ? styles.stepLabelCompleted : styles.stepLabelInactive}>
                Expert{'\n'}Reviewing
              </AppText>
            </View>

            <View style={[styles.stepLine, currentStep >= 3 ? styles.stepLineActive : styles.stepLineInactive]} />

            <View style={styles.stepItem}>
              {currentStep >= 3 ? (
                <View style={[styles.stepCircle, styles.stepCircleCompleted]}>
                  <View style={styles.stepCircleInnerWhite}>
                    <CheckIconSvg width={11} height={11} stroke={theme.colors.vibrantGreen} strokeWidth={3.5} />
                  </View>
                </View>
              ) : (
                <View style={[styles.stepCircle, styles.stepCircleInactive]}>
                  <AppText style={styles.stepNumberInactive}>3</AppText>
                </View>
              )}
              <AppText style={currentStep >= 3 ? styles.stepLabelCompleted : styles.stepLabelInactive}>
                Awaiting{'\n'}Confirmation
              </AppText>
            </View>
          </View>
        </View>
      </View>
    </ScreenWrapper>
  );
};
