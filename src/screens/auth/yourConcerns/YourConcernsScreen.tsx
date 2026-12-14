import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { ScreenWrapper } from '../../../components/layout';
import {
  PrimaryButton,
  BottomWave,
  AppHeader,
} from '../../../components/common';
import { theme } from '../../../config/theme';
import { useUpdateConcernsMutation } from '../../../hooks';
import { useConcernsQuery } from '../../../hooks/queries/useProfileQueries';
import useAuthStore from '../../../store/useAuthStore';
import { useNavigation } from '@react-navigation/native';
import { profileService } from '../../../services/profileService';
import { styles } from './styles';

import ChevronRightSvg from '../../../assets/icons/chevronRight.svg';
import {
  CounselingSvg,
  RelationshipsSvg,
  NutritionSvg,
  FitnessSvg,
  EducationSvg,
  CareerSvg,
  LegalSvg,
  FinanceSvg,
  SleepRestSvg,
  ParentingSvg,
  StressSvg,
  MindfulSvg,
  RecoverySvg,
  GriefSvg,
  LGBTQSvg,
  GrowthSvg,
  AnxietySvg,
  SelfEsteemSvg,
  TraumaSvg,
  BurnoutSvg,
  AddictionSvg,
  AngerSvg,
  PhobiasSvg,
  ADHDSvg,
} from '../../../assets/icons';

export interface ConcernItem {
  id: string;
  label: string;
  iconUrl?: string | null;
  IconComponent: React.FC<any>;
}

const normalizeName = (name?: string): string => {
  if (!name) return '';
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
};

const CONCERN_ICON_MAP: Record<string, React.FC<any>> = {
  counseling: CounselingSvg,
  relationships: RelationshipsSvg,
  nutrition: NutritionSvg,
  fitness: FitnessSvg,
  education: EducationSvg,
  career: CareerSvg,
  legal: LegalSvg,
  finance: FinanceSvg,
  sleeprest: SleepRestSvg,
  parenting: ParentingSvg,
  stress: StressSvg,
  mindful: MindfulSvg,
  recovery: RecoverySvg,
  grief: GriefSvg,
  lgbtq: LGBTQSvg,
  growth: GrowthSvg,
  anxiety: AnxietySvg,
  selfesteem: SelfEsteemSvg,
  trauma: TraumaSvg,
  burnout: BurnoutSvg,
  addiction: AddictionSvg,
  anger: AngerSvg,
  phobias: PhobiasSvg,
  adhd: ADHDSvg,
};

const getConcernIcon = (name?: string): React.FC<any> => {
  const key = normalizeName(name);
  return CONCERN_ICON_MAP[key] || CounselingSvg;
};

interface YourConcernsScreenProps {
  onContinue?: (selectedConcerns: string[]) => void;
  onExploreLater?: () => void;
  onBack?: () => void;
}

export const YourConcernsScreen: React.FC<YourConcernsScreenProps> = ({
  onContinue,
  onExploreLater,
  onBack,
}) => {
  const navigation = useNavigation<any>();
  const user = useAuthStore(state => state.user);
  const {
    data: concernsQueryData,
    isLoading: isLoadingConcerns,
    isError: isConcernsError,
    refetch: refetchConcerns,
  } = useConcernsQuery();
  const updateConcernsMutation = useUpdateConcernsMutation();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initializedRef = React.useRef(false);

  const concernsList: ConcernItem[] = useMemo(() => {
    const rawData = concernsQueryData?.data;
    const items = Array.isArray(rawData)
      ? rawData
      : Array.isArray((rawData as any)?.concerns)
      ? (rawData as any).concerns
      : [];

    if (items.length > 0) {
      return items.map((item: any) => ({
        id: String(item.id || item._id || item.concernId || item.name),
        label: item.name || item.label || item.title || 'Concern',
        iconUrl:
          item.icon &&
          typeof item.icon === 'string' &&
          (item.icon.startsWith('http') || item.icon.startsWith('data:'))
            ? item.icon
            : null,
        IconComponent: getConcernIcon(item.name || item.label || item.title),
      }));
    }
    return [];
  }, [concernsQueryData]);

  useEffect(() => {
    const rawData = concernsQueryData?.data;
    const items = Array.isArray(rawData)
      ? rawData
      : Array.isArray((rawData as any)?.concerns)
      ? (rawData as any).concerns
      : [];

    if (items.length > 0 && !initializedRef.current) {
      initializedRef.current = true;
      const apiSelected = items
        .filter((item: any) => Boolean(item.selected))
        .map((item: any) =>
          String(item.id || item._id || item.concernId || item.name),
        );

      const userConcerns = Array.isArray(user?.concerns) ? user.concerns : [];
      const userSelected = items
        .filter(
          (item: any) =>
            userConcerns.includes(item.id) ||
            userConcerns.includes(item._id) ||
            userConcerns.includes(item.name),
        )
        .map((item: any) =>
          String(item.id || item._id || item.concernId || item.name),
        );

      const merged = Array.from(
        new Set([...apiSelected, ...userSelected]),
      ).filter(Boolean);
      setSelectedIds(merged);
    }
  }, [concernsQueryData, user]);

  const toggleConcern = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id],
    );
  };

  const navigateAway = () => {
    if (navigation?.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Main');
    }
  };

  const handleContinue = async () => {
    if (isSubmitting || updateConcernsMutation.isPending) return;
    setIsSubmitting(true);
    try {
      if (selectedIds.length > 0) {
        await updateConcernsMutation.mutateAsync({
          concernIds: selectedIds,
        });
      } else {
        await updateConcernsMutation.mutateAsync({
          skip: true,
        });
      }

      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        useAuthStore.getState().setUser({
          ...currentUser,
          concerns: selectedIds,
          onboarding: {
            ...currentUser.onboarding,
            completed: true,
            pendingOptionalSteps: [],
          },
        });
      }

      try {
        await profileService.getProfile();
      } catch (e) {
        console.log(
          '[YourConcernsScreen] Failed to refresh profile after continue:',
          e,
        );
      }

      if (onContinue) {
        onContinue(selectedIds);
      } else {
        navigateAway();
      }
    } catch (err) {
      console.log('[YourConcernsScreen] Continue error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExploreLater = async () => {
    if (isSubmitting || updateConcernsMutation.isPending) return;
    setIsSubmitting(true);
    try {
      await updateConcernsMutation.mutateAsync({
        skip: true,
      });

      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        useAuthStore.getState().setUser({
          ...currentUser,
          onboarding: {
            ...currentUser.onboarding,
            completed: true,
            pendingOptionalSteps: [],
          },
        });
      }

      try {
        await profileService.getProfile();
      } catch (e) {
        console.log(
          '[YourConcernsScreen] Failed to refresh profile after explore later:',
          e,
        );
      }

      if (onExploreLater) {
        onExploreLater();
      } else if (onContinue) {
        onContinue([]);
      } else {
        navigateAway();
      }
    } catch (err) {
      console.log('[YourConcernsScreen] Explore later error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigateAway();
    }
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.headerCream}
      renderBackground={() => <BottomWave />}
    >
      <View style={styles.container}>
        <AppHeader
          title="Your Concerns"
          showBack={true}
          onBackPress={handleBack}
          backgroundColor="transparent"
        />

        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.welcomeBox}>
            <Text style={styles.welcomeTitle}>
              What Would You Like Support With?
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Select the areas you’d like help with.{'\n'}You can choose more
              than one.
            </Text>
          </View>

          {isLoadingConcerns && concernsList.length === 0 ? (
            <ActivityIndicator
              size="large"
              color={theme.colors.purple}
              style={styles.loadingIndicator}
            />
          ) : concernsList.length === 0 ? (
            <View style={styles.emptyStateBox}>
              <Text style={styles.emptyStateText}>
                {isConcernsError
                  ? 'Unable to load concerns right now.'
                  : 'No concerns available right now.'}
              </Text>
              <TouchableOpacity
                style={styles.retryButton}
                activeOpacity={0.8}
                onPress={() => refetchConcerns()}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {concernsList.map(item => {
                const isSelected = selectedIds.includes(item.id);
                const IconComp = item.IconComponent;
                return (
                  <View key={item.id} style={styles.gridCell}>
                    <TouchableOpacity
                      style={[
                        styles.cardItem,
                        isSelected && styles.cardItemSelected,
                      ]}
                      activeOpacity={0.8}
                      onPress={() => toggleConcern(item.id)}
                    >
                      <View style={styles.iconContainer}>
                        {item.iconUrl ? (
                          <Image
                            source={{ uri: item.iconUrl }}
                            style={styles.remoteIconImage}
                          />
                        ) : (
                          <IconComp width={36} height={36} />
                        )}
                      </View>
                      <Text
                        style={[
                          styles.cardLabel,
                          isSelected && styles.cardLabelSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>

        <View style={styles.footerContainer}>
          <TouchableOpacity
            style={styles.exploreLaterRow}
            activeOpacity={0.7}
            onPress={handleExploreLater}
          >
            <Text style={styles.exploreLaterText}>I’ll explore later</Text>
            <ChevronRightSvg
              width={14}
              height={14}
              color={theme.colors.purple}
              style={styles.chevronIcon}
            />
          </TouchableOpacity>

          <PrimaryButton
            title="CONTINUE"
            onPress={handleContinue}
            isLoading={isSubmitting || updateConcernsMutation.isPending}
            disabled={isSubmitting || updateConcernsMutation.isPending}
            style={styles.continueButton}
          />
        </View>
      </View>
    </ScreenWrapper>
  );
};
