import React, { useState, useCallback } from 'react';
import { View, Modal, TouchableOpacity, Image, Text, RefreshControl } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper, FormContainer } from '../../../../components/layout';
import { AppText, AppGradientBackground, AppHeader, AppButton } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { styles } from './styles';
import {
  ProfileMenuItem,
  ProfileMenuCard,
  ProfileMenuDivider,
  ProfileUserHeader,
  SosIncompleteBanner,
  ProfileReferBanner,
  ProfileJournalCard,
} from '../../../../components/profile';
import BoxIconSvg from '../../../../assets/icons/boxIcon.svg';
import HeartIconSvg from '../../../../assets/icons/heartIcon.svg';
import UserIconSvg from '../../../../assets/icons/userIcon.svg';
import HeadsetIconSvg from '../../../../assets/icons/headsetIcon.svg';
import DocumentIconSvg from '../../../../assets/icons/documentIcon.svg';
import QuestionCircleIconSvg from '../../../../assets/icons/questionCircleIcon.svg';
import BanknoteIconSvg from '../../../../assets/icons/banknoteIcon.svg';
import InfoIconSvg from '../../../../assets/icons/infoIcon.svg';
import ChatBubbleIconSvg from '../../../../assets/icons/chatBubbleIcon.svg';
import ShieldCheckIconSvg from '../../../../assets/icons/shieldCheckIcon.svg';
import SparkleStarSvg from '../../../../assets/icons/sparkleStar.svg';
import { useLogoutMutation } from '../../../../hooks/mutations/useAuthMutations';
import {
  useCustomerProfileQuery,
  useUpdateProfileMutation,
} from '../../../../hooks';
import useAuthStore from '../../../../store/useAuthStore';
import { useAddressStore } from '../../../../store/useAddressStore';
import { calculateProfileCompletion } from '../../../../utils/profileCompletionHelper';
import { formatDisplayMobile, resolveImageUrl } from '../../../../utils/formatters';
import packageInfo from '../../../../../package.json';

interface ProfileScreenProps {
  onBack?: () => void;
  onLogout?: () => void;
  onDeleteAccount?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  onBack,
  onLogout,
  onDeleteAccount,
}) => {
  const navigation = useNavigation<any>();
  const [isLegalExpanded, setIsLegalExpanded] = useState(false);
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const storeUser = useAuthStore((state) => state.user);
  const profileQuery = useCustomerProfileQuery();
  const { refetch: refetchProfile } = profileQuery;

  useFocusEffect(
    useCallback(() => {
      refetchProfile();
    }, [refetchProfile]),
  );

  const handleRefresh = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await Promise.all([
        refetchProfile(),
        useAddressStore.getState().initialize(),
      ]);
    } finally {
      setIsManualRefreshing(false);
    }
  }, [refetchProfile]);
  const rawProfile = profileQuery.data?.data;
  const rawCustomer = React.useMemo(() => {
    return (
      (rawProfile as any)?.customer ||
      (profileQuery.data as any)?.customer ||
      rawProfile ||
      {}
    );
  }, [profileQuery.data, rawProfile]);
  const currentUserId =
    rawCustomer?.id ||
    (rawCustomer as any)?._id ||
    storeUser?.id ||
    (storeUser as any)?._id ||
    storeUser?.mobile ||
    '';
  const lastProfileUserRef = React.useRef<string>('');

  React.useEffect(() => {
    if (currentUserId && lastProfileUserRef.current !== currentUserId) {
      lastProfileUserRef.current = currentUserId;
      setProfileImageUri(null);
    }
  }, [currentUserId]);

  React.useEffect(() => {
    if (rawCustomer && (rawCustomer.id || rawCustomer._id)) {
      useAuthStore.getState().setUser(rawCustomer);
    }
  }, [rawCustomer]);

  const profile = {
    ...storeUser,
    ...rawCustomer,
    name:
      rawCustomer?.name && rawCustomer.name.trim().toLowerCase() !== 'welzaa user'
        ? rawCustomer.name
        : storeUser?.name && storeUser.name.trim().toLowerCase() !== 'welzaa user'
          ? storeUser.name
          : rawCustomer?.name || storeUser?.name || 'Welzaa User',
    profileCompletion: rawCustomer?.profileCompletion || storeUser?.profileCompletion,
    profileImage: profileImageUri || rawCustomer?.profileImage || storeUser?.profileImage || null,
  };
  const updateProfileMutation = useUpdateProfileMutation();
  const logoutMutation = useLogoutMutation();

  const handleLogout = async () => {
    if (isLoggingOut || logoutMutation.isPending) return;
    setIsLoggingOut(true);
    try {
      const deviceToken = useAuthStore.getState().deviceToken || '';
      await logoutMutation.mutateAsync({ deviceToken });
    } catch {
      await useAuthStore.getState().logout();
    } finally {
      setIsLoggingOut(false);
      if (onLogout) {
        onLogout();
      } else {
        const rootNav = navigation.getParent()?.getParent() || navigation.getParent() || navigation;
        rootNav.reset({
          index: 0,
          routes: [
            {
              name: 'Auth',
              state: {
                routes: [{ name: 'Signup' }],
              },
            },
          ],
        });
      }
    }
  };

  const handleDeleteAccount = () => {
    if (isLoggingOut || logoutMutation.isPending) return;
    if (onDeleteAccount) {
      onDeleteAccount();
    } else {
      navigation.navigate('DeleteAccount');
    }
  };

  const toggleLegalExpanded = () => {
    setIsLegalExpanded((prev) => !prev);
  };

  const avatarUri = resolveImageUrl(profileImageUri || profile?.profileImage || storeUser?.profileImage);
  const displayName = profile?.name || storeUser?.name || 'Welzaa User';
  const userObj: any = profile || storeUser;
  const displayPhone = formatDisplayMobile(userObj?.mobile) || '';
  const displayId =
    userObj?.myReferralCode ||
    userObj?.referralCode ||
    (userObj?._id || userObj?.id
      ? `WLZ${String(userObj?._id || userObj?.id).slice(-5).toUpperCase()}`
      : '');

  const addresses = useAddressStore((state) => state.addresses);
  const completion = calculateProfileCompletion(profile as any, addresses.length);
  const nextAction = completion.nextAction;
  const nextActionTitle: string =
    nextAction?.title
      ? String(nextAction.title)
      : completion.isSosIncomplete
        ? 'Complete your SOS Details'
        : 'Complete your Profile';
  const nextActionScreen: string = nextAction?.screen ? String(nextAction.screen) : '';

  const handleBannerPress = () => {
    const screenName = nextActionScreen?.toLowerCase().trim();
    if (screenName === 'sos_details' || screenName === 'sos') {
      navigation.navigate('Sos');
    } else if (
      screenName === 'personal_info' ||
      screenName === 'personal_information' ||
      screenName === 'personalinfo'
    ) {
      navigation.navigate('PersonalInformation');
    } else if (
      screenName === 'location' ||
      screenName === 'location_access' ||
      screenName === 'locationaccess'
    ) {
      navigation.navigate('LocationAccess');
    } else if (
      screenName === 'concerns' ||
      screenName === 'your_concerns' ||
      screenName === 'yourconcerns'
    ) {
      navigation.navigate('YourConcerns');
    } else if (
      screenName === 'manage_address' ||
      screenName === 'address' ||
      screenName === 'addresses'
    ) {
      navigation.navigate('ManageAddress');
    } else {
      navigation.navigate(completion.isSosIncomplete ? 'Sos' : 'PersonalInformation');
    }
  };

  const showBanner = completion.status !== 'complete' && Boolean(nextAction);

  return (
    <ScreenWrapper
      backgroundColor="transparent"
      edges={['top', 'left', 'right']}
      renderBackground={() => <AppGradientBackground />}
    >
      <AppHeader title="Profile" onBackPress={onBack} />

      <FormContainer
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <ProfileUserHeader
          displayName={displayName}
          displayPhone={displayPhone}
          displayId={displayId}
          avatarUri={avatarUri}
          progress={completion.progress}
          isSosIncomplete={completion.isSosIncomplete}
          isUpdatingProfile={updateProfileMutation.isPending}
          onPressAvatar={() => setIsImageViewerOpen(true)}
        />

        {showBanner && (
          <SosIncompleteBanner
            onPress={handleBannerPress}
            percentage={completion.percentage}
            step={completion.completedCount}
            totalSteps={completion.totalFields}
            title={nextActionTitle}
          />
        )}

        <ProfileReferBanner onPress={() => navigation.navigate('ReferAFriend')} />

        <ProfileMenuCard>
          <ProfileMenuItem
            icon={<BoxIconSvg width={18} height={18} />}
            title="Personal Information"
            onPress={() => navigation.navigate('PersonalInformation')}
          />
          <ProfileMenuDivider />
          <ProfileMenuItem
            icon={<HeartIconSvg width={18} height={18} color={theme.colors.darkText} />}
            title="Mood History"
            onPress={() => navigation.navigate('MoodHistory')}
          />
        </ProfileMenuCard>

        <ProfileJournalCard
          onPressEntries={() => navigation.navigate('JournalEntries')}
        />

        <ProfileMenuCard>
          <ProfileMenuItem
            icon={<HeadsetIconSvg width={18} height={18} />}
            title="Send Feedback"
            onPress={() => navigation.navigate('SendFeedback')}
          />
          <ProfileMenuDivider />
          <ProfileMenuItem
            icon={<DocumentIconSvg width={18} height={18} />}
            title="Legal & Policies"
            isExpanded={isLegalExpanded}
            onPress={toggleLegalExpanded}
          />

          {isLegalExpanded && (
            <View>
              <ProfileMenuDivider />
              <ProfileMenuItem
                icon={<QuestionCircleIconSvg width={18} height={18} />}
                title="FAQ'S"
                onPress={() => navigation.navigate('Faq')}
              />
              <ProfileMenuDivider />
              <ProfileMenuItem
                icon={<BanknoteIconSvg width={18} height={18} />}
                title="Refund Policy"
                onPress={() => navigation.navigate('RefundPolicy')}
              />
              <ProfileMenuDivider />
              <ProfileMenuItem
                icon={<InfoIconSvg width={18} height={18} color={theme.colors.darkText} />}
                title="About us"
                onPress={() => navigation.navigate('AboutUs')}
              />
              <ProfileMenuDivider />
              <ProfileMenuItem
                icon={<ChatBubbleIconSvg width={18} height={18} color={theme.colors.darkText} />}
                title="Terms & Condition"
                onPress={() => navigation.navigate('TermsConditions')}
              />
              <ProfileMenuDivider />
              <ProfileMenuItem
                icon={<ShieldCheckIconSvg width={18} height={18} color={theme.colors.darkText} />}
                title="Privacy Policy"
                onPress={() => navigation.navigate('PrivacyPolicy')}
              />
            </View>
          )}
        </ProfileMenuCard>

        <ProfileMenuCard>
          <ProfileMenuItem
            icon={<UserIconSvg width={18} height={18} color={theme.colors.darkText} />}
            title="SOS"
            onPress={() => navigation.navigate('Sos')}
          />
        </ProfileMenuCard>

        <AppButton
          title="LOG OUT"
          onPress={handleLogout}
          isLoading={isLoggingOut || logoutMutation.isPending}
          loadingText="Logging out..."
          variant="primary"
          size="large"
          style={styles.logoutButton}
        />

        <AppButton
          title="DELETE ACCOUNT"
          onPress={handleDeleteAccount}
          variant="outline"
          size="large"
          style={styles.deleteAccountButton}
          textStyle={styles.deleteAccountText}
        />

        <AppText style={styles.versionText}>
          APP VERSION {packageInfo.version}
        </AppText>
      </FormContainer>

      <Modal
        visible={isImageViewerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsImageViewerOpen(false)}
      >
        <View style={styles.imageViewerOverlay}>
          <TouchableOpacity
            style={styles.imageViewerBackdrop}
            activeOpacity={1}
            onPress={() => setIsImageViewerOpen(false)}
          />
          <View style={styles.imageViewerContent}>
            <TouchableOpacity
              style={styles.imageViewerCloseBtn}
              activeOpacity={0.8}
              onPress={() => setIsImageViewerOpen(false)}
            >
              <Text style={styles.imageViewerCloseText}>✕</Text>
            </TouchableOpacity>

            <View style={styles.imageViewerBox}>
              {avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.imageViewerFullImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.imageViewerPlaceholder}>
                  <SparkleStarSvg width={80} height={80} />
                  <Text style={styles.imageViewerPlaceholderText}>
                    No profile photo uploaded
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.imageViewerNameText}>{displayName}</Text>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};
