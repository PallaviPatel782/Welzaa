import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { theme } from '../../../../config/theme';
import { ExpertData } from '../../../../types';
import { showAppAlert } from '../../../../utils/error';
import {
  VerifiedBadge,
  AppHeader,
  AppText,
  AppButton,
  ExpertAvatar,
} from '../../../../components/common';
import ChevronDownSvg from '../../../../assets/icons/chevronDown.svg';
import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import UserIconSvg from '../../../../assets/icons/userIcon.svg';
import CheckIconSvg from '../../../../assets/icons/checkIcon.svg';
import StarIconSvg from '../../../../assets/icons/starIcon.svg';
import TranslateIconSvg from '../../../../assets/icons/translateIcon.svg';
import LocationPinIconSvg from '../../../../assets/icons/locationPinIcon.svg';
import RelationshipsSvg from '../../../../assets/icons/Relationships.svg';
import MindfulSvg from '../../../../assets/icons/Mindful.svg';
import HeartIconSvg from '../../../../assets/icons/heartIcon.svg';
import { getSessionDoctorAvatar } from '../../../../utils/sessionAvatar';
import {
  useExpertDetailQuery,
  useExpertReviewsInfiniteQuery,
} from '../../../../hooks/queries/useExpertQueries';
import { mapApiExpertToUiExpert } from '../../../../services/expertService';
import { handleExpertApiError } from '../../../../utils/expertErrorHelper';
import { ExpertReviewItem } from '../../../../types/api/expertTypes';
import useAuthStore from '../../../../store/useAuthStore';
import { isOrganizationUser } from '../../../../utils/orgHelper';
import { styles } from './styles';

const formatReviewDate = (isoDate?: string): string => {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const ExpertDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const storeUser = useAuthStore((s) => s.user);
  const isOrgUser = isOrganizationUser(storeUser);

  const initialExpert: ExpertData | undefined = route.params?.expert;
  const expertId: string = route.params?.expertId || initialExpert?.id || '';

  const [isQualificationsExpanded, setIsQualificationsExpanded] = useState(true);
  const [isLocationsExpanded, setIsLocationsExpanded] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const detailQuery = useExpertDetailQuery(expertId);
  const reviewsQuery = useExpertReviewsInfiniteQuery(expertId, 10);
  const lastHandledErrorRef = useRef<unknown>(null);

  useEffect(() => {
    if (
      detailQuery.isError &&
      detailQuery.error &&
      lastHandledErrorRef.current !== detailQuery.error
    ) {
      lastHandledErrorRef.current = detailQuery.error;
      handleExpertApiError(detailQuery.error, navigation, {
        onNotFound: () => navigation.goBack(),
      });
    }
  }, [detailQuery.isError, detailQuery.error, navigation]);

  const expert = useMemo<ExpertData | null>(() => {
    if (detailQuery.data?.data) {
      return mapApiExpertToUiExpert(detailQuery.data.data);
    }
    return initialExpert || null;
  }, [detailQuery.data?.data, initialExpert]);

  const reviewsData = useMemo(() => {
    const pages = reviewsQuery.data?.pages || [];
    const items: ExpertReviewItem[] = [];
    pages.forEach((p) => {
      if (Array.isArray(p.data)) {
        items.push(...p.data);
      }
    });
    const firstPage = pages[0];
    return {
      rating: Number(firstPage?.rating ?? expert?.rating ?? 0),
      totalReviews: Number(
        firstPage?.totalReviews ?? expert?.reviewCount ?? items.length,
      ),
      items,
    };
  }, [reviewsQuery.data?.pages, expert?.rating, expert?.reviewCount]);

  useFocusEffect(
    useCallback(() => {
      setIsBooking(false);
    }, []),
  );

  const canBook = useMemo(() => {
    if (!expert) return false;
    const hasPrice =
      Number(expert.price15Min ?? 0) > 0 ||
      Number(expert.price45Min ?? 0) > 0 ||
      Number(expert.price ?? 0) > 0;
    const hasMode = (expert.offersOnline ?? true) || (expert.offersOffline ?? false);
    return (hasPrice || isOrgUser) && hasMode;
  }, [expert, isOrgUser]);

  const handleBookSession = () => {
    if (isBooking || !expert) return;

    if (!canBook) {
      showAppAlert(
        'Booking Unavailable',
        'This expert has not completed their pricing configuration or is currently not accepting bookings. Please choose another verified expert.',
      );
      return;
    }

    setIsBooking(true);
    setTimeout(() => {
      setIsBooking(false);
      navigation.navigate('BookSessionMarketplace', {
        expertId: expert.id,
        expert,
        category: route.params?.category,
        subCategory: route.params?.subCategory,
      });
    }, 200);
  };

  if (detailQuery.isLoading && !expert) {
    return (
      <ScreenWrapper
        backgroundColor={theme.colors.white}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <StatusBar barStyle="dark-content" />
        <AppHeader
          showBack
          onBackPress={() => navigation.goBack()}
          backgroundColor={theme.colors.white}
        />
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={theme.colors.purple} />
        </View>
      </ScreenWrapper>
    );
  }

  if (!expert) {
    return (
      <ScreenWrapper
        backgroundColor={theme.colors.white}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <StatusBar barStyle="dark-content" />
        <AppHeader
          showBack
          onBackPress={() => navigation.goBack()}
          backgroundColor={theme.colors.white}
        />
        <View style={styles.loadingState}>
          <AppText variant="subtitle">Expert details unavailable</AppText>
        </View>
      </ScreenWrapper>
    );
  }

  const AvatarComponent =
    expert.AvatarSvg && typeof expert.AvatarSvg === 'function'
      ? expert.AvatarSvg
      : getSessionDoctorAvatar(expert.name);
  const qualifications = expert.qualifications || [];
  const locations = expert.locations || [];
  const specialties = expert.specialties || [];
  const defaultDuration =
    expert.durations && expert.durations.length > 0 ? expert.durations[0] : 15;

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <StatusBar barStyle="dark-content" />

      <AppHeader
        showBack
        onBackPress={() => navigation.goBack()}
        backgroundColor={theme.colors.white}
      />

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefreshing}
            onRefresh={async () => {
              setIsManualRefreshing(true);
              try {
                await Promise.all([
                  detailQuery.refetch(),
                  reviewsQuery.refetch(),
                ]);
              } finally {
                setIsManualRefreshing(false);
              }
            }}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <View style={styles.topWhiteSection}>
          <View style={styles.profileHeaderRow}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarImageContainer}>
                <ExpertAvatar
                  uri={expert.profileImage}
                  name={expert.name}
                  AvatarComponent={AvatarComponent}
                  width={110}
                  height={118}
                  borderRadius={16}
                  fontSize={36}
                />
              </View>
              <View style={styles.verifiedBadgePosition}>
                <VerifiedBadge size={22} />
              </View>
            </View>

            <View style={styles.profileMeta}>
              <AppText variant="subtitle" style={styles.doctorName}>
                {expert.name}
              </AppText>
              {expert.title || expert.professionalTitle ? (
                <AppText variant="caption" style={styles.doctorTitle}>
                  {(expert.title || expert.professionalTitle || '').toUpperCase()}
                </AppText>
              ) : null}

              <View style={styles.statusRow}>
                <UserIconSvg width={13} height={13} color={theme.colors.gray} />
                <AppText style={styles.statusText}>
                  {expert.mode}
                  {expert.gender ? ` • ${expert.gender}` : ''}
                  {expert.numberOfSessions && expert.numberOfSessions > 0
                    ? ` • ${expert.numberOfSessions} sessions`
                    : ''}{' '}
                  {expert.isOnline ? (
                    <AppText style={styles.availableTodayText}>• Online Now</AppText>
                  ) : (expert.availableToday ?? expert.isAvailableToday) ? (
                    <AppText style={styles.availableTodayText}>
                      • Available Today
                    </AppText>
                  ) : expert.nextAvailable ? (
                    <AppText style={styles.availableTodayText}>
                      • Next:{' '}
                      {typeof expert.nextAvailable === 'object'
                        ? `${expert.nextAvailable.date || ''} ${expert.nextAvailable.startTime || ''}`.trim()
                        : String(expert.nextAvailable)}
                    </AppText>
                  ) : null}
                </AppText>
              </View>

              <View style={styles.tagRatingRow}>
                {expert.categoryTag ? (
                  <View style={styles.categoryPill}>
                    <AppText style={styles.categoryPillText}>
                      {expert.categoryTag.toUpperCase()}
                    </AppText>
                  </View>
                ) : null}

                {(reviewsData.rating || expert.rating) > 0 ? (
                  <View style={styles.ratingBadge}>
                    <StarIconSvg width={14} height={14} style={styles.starIcon} />
                    <AppText style={styles.ratingScore}>
                      {reviewsData.rating || expert.rating}
                    </AppText>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {specialties.length > 0 && (
            <View style={styles.specialtiesRow}>
              {specialties.map((spec, index) => {
                const SpecialtyIcon =
                  index % 3 === 0
                    ? RelationshipsSvg
                    : index % 3 === 1
                    ? MindfulSvg
                    : HeartIconSvg;
                return (
                  <View key={`${spec.label}-${index}`} style={styles.specialtyPill}>
                    <SpecialtyIcon
                      width={16}
                      height={16}
                      style={styles.specialtyIcon}
                    />
                    <AppText style={styles.specialtyLabel}>{spec.label}</AppText>
                  </View>
                );
              })}
            </View>
          )}

          {Boolean(expert.about || expert.aboutMe || expert.introduction) && (
            <>
              <AppText variant="subtitle" style={styles.aboutHeader}>
                About Me
              </AppText>
              <AppText variant="body" style={styles.aboutParagraph}>
                {expert.about || expert.aboutMe || expert.introduction}
              </AppText>
            </>
          )}
        </View>

        <View style={styles.middleLavenderSection}>
          <View style={styles.infoBoxCard}>
            <View style={styles.infoColumn}>
              <CalendarIconSvg width={18} height={18} color={theme.colors.dark} />
              <AppText style={styles.infoLabel}>Mode of Consultation</AppText>
              <AppText style={styles.infoValue}>
                {expert.consultationModes || expert.mode || 'Online'}
              </AppText>
            </View>

            <View style={styles.infoColumnDivider} />

            <View style={styles.infoColumn}>
              <TranslateIconSvg width={18} height={18} color={theme.colors.dark} />
              <AppText style={styles.infoLabel}>Languages</AppText>
              <AppText style={styles.infoValue}>
                {expert.languages && expert.languages.length > 0
                  ? expert.languages.join(', ')
                  : '-'}
              </AppText>
            </View>

            <View style={styles.infoColumnDivider} />

            <View style={styles.infoColumn}>
              <UserIconSvg width={18} height={18} color={theme.colors.dark} />
              <AppText style={styles.infoLabel}>Experience</AppText>
              <AppText style={styles.infoValue}>
                {Number(expert.experienceYears) > 0
                  ? `${expert.experienceYears}+ Years`
                  : expert.ageGroups || '-'}
              </AppText>
            </View>
          </View>

          {qualifications.length > 0 && (
            <View style={styles.accordionBox}>
              <TouchableOpacity
                style={styles.accordionHeader}
                activeOpacity={0.8}
                onPress={() =>
                  setIsQualificationsExpanded(!isQualificationsExpanded)
                }
              >
                <View style={styles.accordionTitleGroup}>
                  <View style={styles.greenBadgeCircle}>
                    <CheckIconSvg
                      width={12}
                      height={12}
                      color={theme.colors.white}
                      stroke={theme.colors.white}
                      strokeWidth={3}
                    />
                  </View>
                  <AppText style={styles.accordionTitle}>
                    Education & Qualifications
                  </AppText>
                </View>

                <View
                  style={[
                    styles.chevronRotation,
                    !isQualificationsExpanded && styles.chevronRotated,
                  ]}
                >
                  <ChevronDownSvg
                    width={18}
                    height={18}
                    color={theme.colors.dark}
                  />
                </View>
              </TouchableOpacity>

              {isQualificationsExpanded && (
                <View style={styles.accordionBody}>
                  {qualifications.map((item, idx) => (
                    <View key={idx} style={styles.qualificationItem}>
                      <AppText style={styles.qualificationDegree}>
                        • {item.degree}
                      </AppText>
                      <AppText style={styles.qualificationInstitute}>
                        {item.institute}
                        {item.year ? ` (${item.year})` : ''}
                      </AppText>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {locations.length > 0 && (
            <View style={[styles.accordionBox, styles.locationsAccordion]}>
              <TouchableOpacity
                style={styles.accordionHeader}
                activeOpacity={0.8}
                onPress={() => setIsLocationsExpanded(!isLocationsExpanded)}
              >
                <View style={styles.accordionTitleGroup}>
                  <View style={styles.locationBadgeCircle}>
                    <LocationPinIconSvg
                      width={13}
                      height={13}
                      color={theme.colors.purple}
                    />
                  </View>
                  <AppText style={styles.accordionTitle}>
                    Practice Locations
                  </AppText>
                </View>

                <View
                  style={[
                    styles.chevronRotation,
                    !isLocationsExpanded && styles.chevronRotated,
                  ]}
                >
                  <ChevronDownSvg
                    width={18}
                    height={18}
                    color={theme.colors.dark}
                  />
                </View>
              </TouchableOpacity>

              {isLocationsExpanded && (
                <View style={styles.accordionBody}>
                  {locations.map((loc, idx) => (
                    <View key={idx} style={styles.qualificationItem}>
                      <AppText style={styles.qualificationDegree}>
                        • {loc.address}
                      </AppText>
                      <AppText style={styles.qualificationInstitute}>
                        {[loc.city, loc.state, loc.pincode]
                          .filter(Boolean)
                          .join(', ')}
                      </AppText>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          <View style={styles.reviewsCard}>
            <View style={styles.reviewsHeaderRow}>
              <AppText style={styles.reviewsSectionTitle}>
                Patient Reviews
              </AppText>
              <View style={styles.reviewsSummaryBadge}>
                <StarIconSvg width={13} height={13} style={styles.starIcon} />
                <AppText style={styles.reviewsSummaryText}>
                  {reviewsData.rating.toFixed(1)} ({reviewsData.totalReviews})
                </AppText>
              </View>
            </View>

            {reviewsQuery.isLoading ? (
              <ActivityIndicator
                color={theme.colors.purple}
                style={styles.reviewsLoader}
              />
            ) : reviewsData.items.length > 0 ? (
              <View>
                {reviewsData.items.map((rev, idx) => (
                  <View
                    key={rev.id || `${rev.name}-${idx}`}
                    style={[
                      styles.reviewItem,
                      idx === reviewsData.items.length - 1 &&
                        styles.reviewItemLast,
                    ]}
                  >
                    <View style={styles.reviewTopRow}>
                      <AppText style={styles.reviewerName}>{rev.name}</AppText>
                      <View style={styles.reviewRatingPill}>
                        <StarIconSvg
                          width={11}
                          height={11}
                          style={styles.reviewStarIcon}
                        />
                        <AppText style={styles.reviewRatingValue}>
                          {rev.rating}
                        </AppText>
                      </View>
                    </View>
                    {rev.comment ? (
                      <AppText style={styles.reviewComment}>
                        {rev.comment}
                      </AppText>
                    ) : null}
                    {rev.createdAt ? (
                      <AppText style={styles.reviewDate}>
                        {formatReviewDate(rev.createdAt)}
                      </AppText>
                    ) : null}
                  </View>
                ))}

                {reviewsQuery.hasNextPage && (
                  <TouchableOpacity
                    style={styles.loadMoreReviewsBtn}
                    onPress={() => reviewsQuery.fetchNextPage()}
                    disabled={reviewsQuery.isFetchingNextPage}
                  >
                    {reviewsQuery.isFetchingNextPage ? (
                      <ActivityIndicator
                        size="small"
                        color={theme.colors.purple}
                      />
                    ) : (
                      <AppText style={styles.loadMoreReviewsText}>
                        Load More Reviews ({reviewsData.items.length} of{' '}
                        {reviewsData.totalReviews})
                      </AppText>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <AppText style={styles.noReviewsText}>
                No reviews yet for this expert.
              </AppText>
            )}
          </View>
        </View>

        <View style={styles.slotBannerStrip}>
          <CalendarIconSvg width={18} height={18} color={theme.colors.purple} />
          <AppText style={styles.slotBannerText}>
            Next available slot:{' '}
            <AppText style={styles.slotBannerTimeText}>
              {expert.nextSlot || 'No upcoming slots'}
            </AppText>
          </AppText>
        </View>
      </ScrollView>

      <View style={styles.bottomFooterSafeArea}>
        <View style={styles.footerContainer}>
          <View style={styles.priceContainer}>
            <AppText style={styles.footerPrice}>
              {isOrgUser ? '1 Credit ' : `₹ ${expert.price} `}
              <AppText style={styles.footerSessionText}>/session</AppText>
            </AppText>
            <AppText style={styles.footerSubtext}>
              {expert.sessionDuration ||
                `for ${defaultDuration} mins consultation`}
            </AppText>
          </View>

          <AppButton
            title={canBook ? 'Book Session' : 'Booking Unavailable'}
            disabled={!canBook}
            onPress={handleBookSession}
            isLoading={isBooking}
            loadingText="Proceeding..."
            size="large"
          />
        </View>
      </View>
    </ScreenWrapper>
  );
};
