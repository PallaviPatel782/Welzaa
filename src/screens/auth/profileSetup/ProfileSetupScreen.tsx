import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { ScreenWrapper, FormContainer } from '../../../components/layout';
import { PrimaryButton, BottomWave, AppHeader } from '../../../components/common';
import UserIconSvg from '../../../assets/icons/userIcon.svg';
import CameraIconSvg from '../../../assets/icons/cameraIcon.svg';
import LocationPinIconSvg from '../../../assets/icons/locationPinIcon.svg';
import { theme } from '../../../config/theme';
import { isValidName } from '../../../utils/validators';
import { useUpdateProfileMutation } from '../../../hooks/mutations/useProfileMutations';
import { useCustomerProfileQuery } from '../../../hooks/queries/useProfileQueries';
import useAuthStore from '../../../store/useAuthStore';
import { styles } from './styles';

export interface ProfileSetupData {
  fullName: string;
  location: string;
  gender: string;
  photoUrl?: string;
}

interface ProfileSetupScreenProps {
  initialLocation?: string;
  onContinue?: (data: ProfileSetupData) => void;
  onBack?: () => void;
}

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

export const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({
  initialLocation = '',
  onContinue,
  onBack,
}) => {
  const user = useAuthStore((state) => state.user);
  const profileQuery = useCustomerProfileQuery();
  const effectiveUser = (profileQuery.data?.data as any)?.customer || profileQuery.data?.data || user;

  const getInitialLoc = () => {
    if (initialLocation) {
      return initialLocation;
    }
    return (
      effectiveUser?.location?.label ||
      effectiveUser?.location?.village ||
      (effectiveUser?.city ? `${effectiveUser.city}, ${effectiveUser?.state || ''}` : '') ||
      ''
    );
  };

  const [fullName, setFullName] = useState<string>(effectiveUser?.name || '');
  const [location, setLocation] = useState<string>(getInitialLoc());
  const [selectedGender, setSelectedGender] = useState(normalizeGender(effectiveUser?.gender));
  const [photoUri, setPhotoUri] = useState<string | null>(effectiveUser?.profileImage || null);
  const [fullNameTouched, setFullNameTouched] = useState(false);
  const [locationTouched, setLocationTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (effectiveUser) {
      if (effectiveUser.name) {
        setFullName((prev: string) => (!prev ? effectiveUser.name : prev));
      }
      if (effectiveUser.gender) {
        setSelectedGender(normalizeGender(effectiveUser.gender));
      }
      if (effectiveUser.profileImage) {
        setPhotoUri((prev: string | null) => (!prev ? effectiveUser.profileImage : prev));
      }
      const locLabel =
        effectiveUser.location?.label ||
        effectiveUser.location?.village ||
        (effectiveUser.city ? `${effectiveUser.city}, ${effectiveUser?.state || ''}` : '');
      if (locLabel) {
        setLocation((prev: string) => (!prev ? locLabel : prev));
      }
    }
  }, [effectiveUser]);

  const handleSelectImage = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 600,
        maxHeight: 600,
        selectionLimit: 1,
      });

      if (result.assets && result.assets.length > 0 && result.assets[0].uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
    }
  };

  const getFullNameError = (): string | null => {
    if (!fullNameTouched) return null;
    const trimmed = fullName.trim();
    if (trimmed.length === 0) return 'Full name is required';
    if (trimmed.length < 2) return 'Full name must be at least 2 characters';
    if (!isValidName(trimmed)) return 'Full name should only contain letters';
    return null;
  };

  const getLocationError = (): string | null => {
    if (!locationTouched) return null;
    if (location.trim().length === 0) return 'Location is required';
    return null;
  };

  const fullNameError = getFullNameError();
  const locationError = getLocationError();

  const isFormValid =
    isValidName(fullName) &&
    location.trim().length > 0 &&
    selectedGender !== '';

  const updateProfileMutation = useUpdateProfileMutation();

  const handleContinue = async () => {
    setFullNameTouched(true);
    setLocationTouched(true);
    if (!isFormValid || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await updateProfileMutation.mutateAsync({
        name: fullName.trim(),
        gender: selectedGender,
        profileImage: photoUri
          ? {
              uri: photoUri,
              name: 'profile.jpg',
              type: 'image/jpeg',
            }
          : undefined,
      });

      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        useAuthStore.getState().setUser({
          ...currentUser,
          name: fullName.trim(),
          gender: selectedGender,
          profileImage: photoUri || currentUser.profileImage,
        });
      }
    } catch {
    } finally {
      setIsSubmitting(false);
      if (onContinue) {
        onContinue({
          fullName: fullName.trim(),
          location: location.trim(),
          gender: selectedGender,
          photoUrl: photoUri || undefined,
        });
      }
    }
  };

  return (
    <ScreenWrapper backgroundColor={theme.colors.headerCream} renderBackground={() => <BottomWave />}>
      <FormContainer scrollToEndOnKeyboard={true}>
        <AppHeader
          title="Profile Setup"
          showBack={Boolean(onBack)}
          onBackPress={onBack}
          backgroundColor="transparent"
        />

        <View style={styles.welcomeBox}>
          <Text style={styles.welcomeTitle}>Let’s Get to Know You</Text>
          <Text style={styles.welcomeSubtitle}>
            A few details will help us personalize your Welzaa experience
          </Text>
        </View>

        <View style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatarDashedCircle}
            activeOpacity={0.8}
            onPress={handleSelectImage}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatarImage} />
            ) : (
              <CameraIconSvg width={32} height={32} color={theme.colors.slateGray} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            style={{ marginTop: 8 }}
            onPress={handleSelectImage}
          >
            <Text style={styles.addPhotoLink}>
              {photoUri ? '✓ Change Photo' : '+ Add Photo'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.addPhotoSubtext}>You can change this later.</Text>
        </View>

        <View style={styles.formContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <View style={[styles.inputWrapper, Boolean(fullNameError) && styles.inputWrapperError]}>
              <UserIconSvg width={18} height={18} style={{ marginRight: 10 }} />
              <Text style={styles.divider}>|</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your full name"
                placeholderTextColor={theme.colors.slateGray}
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  if (!fullNameTouched && text.length > 0) setFullNameTouched(true);
                }}
                onBlur={() => setFullNameTouched(true)}
              />
            </View>
            {fullNameError && <Text style={styles.errorText}>{fullNameError}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Location</Text>
            <View style={[styles.inputWrapper, Boolean(locationError) && styles.inputWrapperError]}>
              <LocationPinIconSvg width={18} height={18} color={theme.colors.black} style={{ marginRight: 10 }} />
              <Text style={styles.divider}>|</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your location"
                placeholderTextColor={theme.colors.slateGray}
                value={location}
                onChangeText={(text) => {
                  setLocation(text);
                  if (!locationTouched && text.length > 0) setLocationTouched(true);
                }}
                onBlur={() => setLocationTouched(true)}
              />
            </View>
            {locationError && <Text style={styles.errorText}>{locationError}</Text>}
          </View>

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
                  <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                    {isSelected && <View style={styles.radioInnerCircle} />}
                  </View>
                  <Text style={[styles.radioLabel, isSelected && styles.radioLabelSelected]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <PrimaryButton
            title="CONTINUE"
            onPress={handleContinue}
            isLoading={isSubmitting || updateProfileMutation.isPending}
            disabled={!isFormValid || isSubmitting || updateProfileMutation.isPending}
            style={styles.continueButton}
          />
        </View>
      </FormContainer>
    </ScreenWrapper>
  );
};
