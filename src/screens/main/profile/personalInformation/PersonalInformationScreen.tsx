import React, { useState, useEffect, useRef } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { ScreenWrapper, FormContainer } from '../../../../components/layout';
import { AppHeader, AppText, AppButton } from '../../../../components/common';
import { CustomDatePicker } from '../../../../components/common/CustomDatePicker/CustomDatePicker';
import { theme } from '../../../../config/theme';
import {
  MinorAlertBanner,
  ProfileAvatar,
  InputField,
  ParentsInfoSection,
} from '../../../../components/profile';
import {
  useCustomerProfileQuery,
  useUpdatePersonalInfoMutation,
  useUpdateProfileMutation,
} from '../../../../hooks';
import { queryKeys } from '../../../../hooks/queries/queryKeys';
import useAuthStore from '../../../../store/useAuthStore';
import { handleMutationError, showApiToast, getErrorMessage, showAppAlert } from '../../../../utils/error';
import {
  formatDisplayMobile,
  resolveImageUrl,
} from '../../../../utils/formatters';
import {
  cleanMobile,
  isAdultFromDob,
  isMinorFromDob,
  isValidEmail,
  isValidIndianMobile,
} from '../../../../utils/validators';
import { styles } from './styles';

const GENDER_OPTIONS = [
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'non_binary', label: 'Non - binary' },
  { id: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const normalizeGender = (g?: string): string => {
  if (!g) return 'female';
  const lower = g.toLowerCase().trim();
  if (lower === 'non-binary' || lower === 'non binary') return 'non_binary';
  if (lower === 'prefer-not-to-say' || lower === 'prefer not to say') return 'prefer_not_to_say';
  return lower;
};

export const PersonalInformationScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const queryClient = useQueryClient();

  const storeUser = useAuthStore(state => state.user);
  const profileQuery = useCustomerProfileQuery();

  const getInitialMinor = () => {
    if (storeUser?.onboarding?.isMinor !== undefined)
      return Boolean(storeUser.onboarding.isMinor);
    if (storeUser?.isMinor !== undefined) return Boolean(storeUser.isMinor);
    const dobStr = storeUser?.dob || storeUser?.dateOfBirth;
    if (dobStr) {
      if (isMinorFromDob(dobStr)) return true;
      if (isAdultFromDob(dobStr)) return false;
    }
    if (route.params?.isMinor !== undefined)
      return Boolean(route.params.isMinor);
    return false;
  };

  const getInitialDob = () => {
    const rawDob = storeUser?.dob || storeUser?.dateOfBirth;
    if (!rawDob) return '';
    if (rawDob.includes('/')) return rawDob;
    const dobDate = new Date(rawDob);
    if (!isNaN(dobDate.getTime())) {
      const d = String(dobDate.getUTCDate()).padStart(2, '0');
      const m = String(dobDate.getUTCMonth() + 1).padStart(2, '0');
      const y = dobDate.getUTCFullYear();
      return `${d}/${m}/${y}`;
    }
    return '';
  };

  const parentGuardian = storeUser?.parentGuardian || storeUser?.parentInfo;

  const [isMinor, setIsMinor] = useState<boolean>(getInitialMinor());
  const [photoUri, setPhotoUri] = useState<string | null>(
    resolveImageUrl(storeUser?.profileImage) || null,
  );
  const [firstName, setFirstName] = useState(storeUser?.name || '');
  const [email, setEmail] = useState(storeUser?.email || '');
  const [mobileNumber, setMobileNumber] = useState(
    formatDisplayMobile(storeUser?.mobile),
  );
  const [dob, setDob] = useState(getInitialDob());
  const parsedDobDate = React.useMemo(() => {
    if (!dob) return null;
    const parts = dob.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      if (!isNaN(d.getTime())) return d;
    }
    const fallback = new Date(dob);
    return !isNaN(fallback.getTime()) ? fallback : null;
  }, [dob]);
  const [selectedGender, setSelectedGender] = useState<string>(
    normalizeGender(storeUser?.gender),
  );

  const [parentName, setParentName] = useState(
    parentGuardian?.name || parentGuardian?.parentName || '',
  );
  const [relationship, setRelationship] = useState(
    parentGuardian?.relationship || '',
  );
  const [parentEmail, setParentEmail] = useState(
    parentGuardian?.email || parentGuardian?.parentEmail || '',
  );
  const [parentMobile, setParentMobile] = useState(
    cleanMobile(parentGuardian?.mobile || parentGuardian?.parentMobile || ''),
  );

  const [isLoading, setIsLoading] = useState(false);
  const formRef = useRef<any>(null);

  const handleFocusParentsSection = () => {
    setTimeout(() => {
      formRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  const updatePersonalInfoMutation = useUpdatePersonalInfoMutation();
  const updateProfileMutation = useUpdateProfileMutation();

  const lastLoadedUserRef = useRef<string>('');

  useEffect(() => {
    const rawData = profileQuery.data?.data;
    const p = (rawData as any)?.customer || rawData || storeUser;
    const pIdentifier = p?.id || (p as any)?._id || p?.mobile || '';

    if (p && pIdentifier && lastLoadedUserRef.current !== pIdentifier) {
      lastLoadedUserRef.current = pIdentifier;
      setFirstName(p.name || '');
      setEmail(p.email || '');
      setMobileNumber(formatDisplayMobile(p.mobile));
      if (p.dob) {
        setDob(p.dob);
      } else if (p.dateOfBirth) {
        const dobDate = new Date(p.dateOfBirth);
        if (!isNaN(dobDate.getTime())) {
          const d = String(dobDate.getUTCDate()).padStart(2, '0');
          const m = String(dobDate.getUTCMonth() + 1).padStart(2, '0');
          const y = dobDate.getUTCFullYear();
          setDob(`${d}/${m}/${y}`);
        } else {
          setDob('');
        }
      } else {
        setDob('');
      }
      setPhotoUri(resolveImageUrl(p.profileImage) || null);
      if (p.gender) {
        setSelectedGender(normalizeGender(p.gender));
      }

      if (p.onboarding?.isMinor !== undefined) {
        setIsMinor(Boolean(p.onboarding.isMinor));
      } else if (p.isMinor !== undefined) {
        setIsMinor(Boolean(p.isMinor));
      } else if (p.dob || p.dateOfBirth) {
        const rawDate = p.dob || p.dateOfBirth;
        if (isMinorFromDob(rawDate)) {
          setIsMinor(true);
        } else if (isAdultFromDob(rawDate)) {
          setIsMinor(false);
        }
      }

      const pg = p.parentGuardian || p.parentInfo;
      setParentName(pg?.name || pg?.parentName || '');
      setRelationship(pg?.relationship || '');
      setParentEmail(pg?.email || pg?.parentEmail || '');
      setParentMobile(cleanMobile(pg?.mobile || pg?.parentMobile || ''));
    }
  }, [profileQuery.data, storeUser]);

  const handleSaveDetails = async () => {
    if (
      isLoading ||
      updatePersonalInfoMutation.isPending ||
      updateProfileMutation.isPending
    )
      return;

    const trimmedName = firstName.trim();
    if (!trimmedName || trimmedName.length < 2) {
      showApiToast('error', 'Please enter a valid name (at least 2 characters)');
      return;
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !isValidEmail(trimmedEmail)) {
      showApiToast('error', 'Please enter a valid email address');
      return;
    }

    if (isMinor) {
      const trimmedParentName = parentName.trim();
      if (!trimmedParentName || trimmedParentName.length < 2) {
        showApiToast('error', 'Please enter parent/guardian name');
        return;
      }

      const cleanedParentMobile = cleanMobile(parentMobile);
      if (!isValidIndianMobile(cleanedParentMobile)) {
        showApiToast('error', 'Please enter a valid 10-digit parent mobile number');
        return;
      }

      const trimmedParentEmail = parentEmail.trim();
      if (trimmedParentEmail && !isValidEmail(trimmedParentEmail)) {
        showApiToast('error', 'Please enter a valid parent email address');
        return;
      }
    }

    setIsLoading(true);

    const isLocalPhoto = Boolean(
      photoUri &&
      !photoUri.startsWith('http://') &&
      !photoUri.startsWith('https://'),
    );

    try {
      let photoCustomer: any = null;
      let infoCustomer: any = null;

      const profilePayload: any = {
        name: trimmedName,
        gender: selectedGender,
      };

      if (isLocalPhoto && photoUri) {
        profilePayload.profileImage = {
          uri: photoUri,
          name: 'profile.jpg',
          type: 'image/jpeg',
        };
      }

      const photoRes = await updateProfileMutation.mutateAsync(profilePayload);
      photoCustomer = (photoRes?.data as any)?.customer || photoRes?.data;

      const personalInfoPayload: any = {
        name: trimmedName,
        ...(dob ? { dateOfBirth: dob } : {}),
      };

      if (trimmedEmail) {
        personalInfoPayload.email = trimmedEmail;
      }

      if (isMinor) {
        personalInfoPayload.parentName = parentName.trim();
        personalInfoPayload.relationship = relationship.trim() || 'Parent';

        const verifiedParentMobile = cleanMobile(
          storeUser?.parentGuardian?.mobile ||
          storeUser?.parentInfo?.parentMobile ||
          (storeUser?.parentInfo as any)?.mobile ||
          parentMobile,
        );
        if (verifiedParentMobile) {
          personalInfoPayload.parentMobile = verifiedParentMobile;
        }

        if (parentEmail.trim()) {
          personalInfoPayload.parentEmail = parentEmail.trim();
        }
      }

      try {
        const infoRes = await updatePersonalInfoMutation.mutateAsync(
          personalInfoPayload,
        );
        infoCustomer = (infoRes?.data as any)?.customer || infoRes?.data;
      } catch (infoErr: any) {
        const errorMsg = getErrorMessage(infoErr);
        showAppAlert(
          'Personal Info Update',
          errorMsg || 'Changing Date of Birth is not permitted while parent consent is pending or for this account status.',
        );
        setIsLoading(false);
        return;
      }

      const mergedCustomer: any = {
        ...storeUser,
        ...(photoCustomer || {}),
        ...(infoCustomer || {}),
        gender: selectedGender,
      };

      if (firstName.trim()) {
        mergedCustomer.name = firstName.trim();
      }

      if (email.trim()) {
        mergedCustomer.email = email.trim();
      }

      if (dob) {
        mergedCustomer.dob = dob;
        mergedCustomer.dateOfBirth = dob;
      }

      const finalImage = resolveImageUrl(
        photoCustomer?.profileImage ||
        (infoCustomer?.profileImage ? infoCustomer.profileImage : null) ||
        photoUri ||
        storeUser?.profileImage ||
        null,
      );
      if (finalImage) {
        mergedCustomer.profileImage = finalImage;
      }

      if (isMinor) {
        mergedCustomer.parentGuardian = {
          ...(storeUser?.parentGuardian || {}),
          ...(infoCustomer?.parentGuardian || {}),
          name:
            parentName.trim() ||
            infoCustomer?.parentGuardian?.name ||
            storeUser?.parentGuardian?.name,
          relationship:
            relationship.trim() ||
            infoCustomer?.parentGuardian?.relationship ||
            storeUser?.parentGuardian?.relationship,
          email:
            parentEmail.trim() ||
            infoCustomer?.parentGuardian?.email ||
            storeUser?.parentGuardian?.email,
          mobile:
            cleanMobile(parentMobile) ||
            infoCustomer?.parentGuardian?.mobile ||
            storeUser?.parentGuardian?.mobile,
          consentGiven: true,
        };
      }

      console.log(
        '[PersonalInformationScreen] Updating local store and query cache with merged customer:',
        mergedCustomer,
      );

      useAuthStore.getState().setUser(mergedCustomer);
      const uIdentifier =
        mergedCustomer?.id ||
        (mergedCustomer as any)?._id ||
        mergedCustomer?.mobile ||
        'current';
      queryClient.setQueryData([...queryKeys.profile.me(), uIdentifier], {
        success: true,
        data: mergedCustomer,
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.accountDeletion.all });

      console.log(
        '[PersonalInformationScreen] All details successfully updated!',
      );
      showApiToast('success', 'Profile details updated successfully!');
      navigation.goBack();
    } catch (err: any) {
      console.log('[PersonalInformationScreen] Error updating details:', err);
      handleMutationError(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader
        title="Personal Information"
        onBackPress={() => navigation.goBack()}
      />

      {isMinor && <MinorAlertBanner />}

      <FormContainer
        ref={formRef}
        style={styles.mainContainer}
        contentContainerStyle={styles.scrollContent}
        footer={
          <View style={styles.fixedBottomContainer}>
            <AppButton
              title="SAVE DETAILS"
              onPress={handleSaveDetails}
              isLoading={
                isLoading ||
                updatePersonalInfoMutation.isPending ||
                updateProfileMutation.isPending
              }
              loadingText="Saving details..."
              size="large"
            />
          </View>
        }
      >
        <ProfileAvatar photoUri={photoUri} onPhotoChange={setPhotoUri} />

        <AppText style={styles.introText}>
          Hey! Can you give us an intro?
        </AppText>

        <InputField
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First Name"
        />

        <InputField
          label="Email (Optional)"
          value={email}
          onChangeText={setEmail}
          placeholder="example@mail.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <InputField
          label="Mobile Number"
          value={mobileNumber}
          placeholder="+91 - 1234567890"
          editable={false}
        />

        <CustomDatePicker
          label="Date of Birth"
          placeholder="DD / MM / YYYY"
          value={parsedDobDate}
          onDateSelect={(_date, formattedDate) => {
            setDob(formattedDate);
          }}
        />

        <View style={styles.genderSection}>
          <Text style={styles.genderTitle}>Select Your Gender</Text>
          {GENDER_OPTIONS.map((item) => {
            const isSelected = selectedGender === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.radioRow}
                activeOpacity={0.8}
                onPress={() => setSelectedGender(item.id)}
              >
                <View
                  style={[
                    styles.radioCircle,
                    isSelected && styles.radioCircleSelected,
                  ]}
                >
                  {isSelected && <View style={styles.radioInnerCircle} />}
                </View>
                <Text
                  style={[
                    styles.radioLabel,
                    isSelected && styles.radioLabelSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {isMinor && (
          <ParentsInfoSection
            parentName={parentName}
            setParentName={setParentName}
            relationship={relationship}
            setRelationship={setRelationship}
            parentEmail={parentEmail}
            setParentEmail={setParentEmail}
            parentMobile={parentMobile}
            setParentMobile={setParentMobile}
            onFocusField={handleFocusParentsSection}
          />
        )}
      </FormContainer>
    </ScreenWrapper>
  );
};
