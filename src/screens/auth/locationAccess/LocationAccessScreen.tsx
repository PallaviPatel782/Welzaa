import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import MapView, { Region, PROVIDER_GOOGLE } from 'react-native-maps';
import { ScreenWrapper } from '../../../components/layout';
import {
  PrimaryButton,
  AppHeader,
  AppText,
  BottomSheet,
} from '../../../components/common';
import {
  useGooglePlaces,
  PlaceSuggestion,
} from '../../../hooks/useGooglePlaces';
import {
  requestLocationPermission,
  getCurrentLocation,
  reverseGeocodeLocation,
  LocationData,
} from '../../../utils/locationHelper';
import { theme } from '../../../config/theme';
import { showAppAlert } from '../../../utils/error';
import MapPinBadgeSvg from '../../../assets/icons/mapPinBadge.svg';
import SearchIconSvg from '../../../assets/icons/searchIcon.svg';
import TargetGpsIconSvg from '../../../assets/icons/targetGpsIcon.svg';
import HomeIconSvg from '../../../assets/icons/home.svg';
import BriefcaseWorkIconSvg from '../../../assets/icons/briefcaseWorkIcon.svg';
import LocationPinIconSvg from '../../../assets/icons/locationPinIcon.svg';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useUpdateLocationMutation } from '../../../hooks/mutations/useProfileMutations';
import { useAddressStore } from '../../../store/useAddressStore';
import { styles } from './styles';

const INITIAL_MAP_CAMERA_REGION: Region = {
  latitude: 20.5937,
  longitude: 78.9629,
  latitudeDelta: 15,
  longitudeDelta: 15,
};

const DEBOUNCE_MS = 350;

interface LocationAccessScreenProps {
  onConfirmLocation?: (location: LocationData) => void;
  onBack?: () => void;
}

export const LocationAccessScreen: React.FC<LocationAccessScreenProps> = ({
  onConfirmLocation,
  onBack,
}) => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const effectiveOnConfirm =
    onConfirmLocation || route.params?.onConfirmLocation;
  const effectiveOnBack =
    onBack || (navigation.canGoBack() ? () => navigation.goBack() : undefined);

  const mapRef = useRef<MapView | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialGpsPendingRef = useRef(true);
  const isMapReadyRef = useRef(false);
  const hasInitializedRef = useRef(false);

  const [hasPermission, setHasPermission] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingFocused, setIsSearchingFocused] = useState(false);
  const [fetchingAddress, setFetchingAddress] = useState(true);

  const [currentLocation, setCurrentLocation] = useState<LocationData>({
    address: 'Detecting location...',
    fullAddress: '',
    latitude: 0,
    longitude: 0,
    city: '',
    state: '',
  });

  const [isDetailsModalVisible, setIsDetailsModalVisible] = useState(false);
  const [selectedTag, setSelectedTag] = useState<'Home' | 'Work' | 'Other'>(
    'Home',
  );
  const [customTitle, setCustomTitle] = useState('');
  const [formAddressLine, setFormAddressLine] = useState('');
  const [formVillage, setFormVillage] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formState, setFormState] = useState('');
  const [formPincode, setFormPincode] = useState('');

  useEffect(() => {
    if (currentLocation.fullAddress || currentLocation.address) {
      setFormAddressLine(
        currentLocation.fullAddress || currentLocation.address || '',
      );
      setFormVillage(
        currentLocation.addressLine ||
          currentLocation.address.split(',')[0] ||
          '',
      );
      setFormCity(currentLocation.city || '');
      setFormState(currentLocation.state || '');
      setFormPincode(currentLocation.pincode || '');
    }
  }, [currentLocation]);

  const {
    suggestions,
    isSearching,
    searchPlaces,
    getPlaceDetails,
    setSuggestions,
  } = useGooglePlaces();

  const animateMapToRegion = useCallback((region: Region) => {
    try {
      if (mapRef.current) {
        mapRef.current.animateToRegion(region, 800);
      }
    } catch (err) {
      console.log('animateToRegion error:', err);
    }
  }, []);

  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    if (!lat || !lng) return;
    setFetchingAddress(true);
    try {
      const locData = await reverseGeocodeLocation(lat, lng);
      setCurrentLocation(locData);
    } catch (e) {
      console.log('reverseGeocode error:', e);
    } finally {
      setFetchingAddress(false);
    }
  }, []);

  const fetchGPS = useCallback(async () => {
    setFetchingAddress(true);
    try {
      const coords = await getCurrentLocation();
      isInitialGpsPendingRef.current = false;
      const newRegion: Region = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      animateMapToRegion(newRegion);
      await reverseGeocode(coords.latitude, coords.longitude);
    } catch (err) {
      console.log('fetchGPS error:', err);
      isInitialGpsPendingRef.current = false;
    } finally {
      setFetchingAddress(false);
    }
  }, [animateMapToRegion, reverseGeocode]);

  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    let alive = true;
    (async () => {
      const ok = await requestLocationPermission();
      if (!alive) return;
      if (ok) {
        setHasPermission(true);
        fetchGPS();
      } else {
        setHasPermission(false);
        isInitialGpsPendingRef.current = false;
        reverseGeocode(28.8073, 79.0254);
      }
    })();

    return () => {
      alive = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchGPS, reverseGeocode]);

  const handleRegionChange = useCallback(
    (r: Region, details?: { isGesture?: boolean }) => {
      if (details?.isGesture) {
        isInitialGpsPendingRef.current = false;
      }

      if (isInitialGpsPendingRef.current) {
        return;
      }

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        reverseGeocode(r.latitude, r.longitude);
      }, DEBOUNCE_MS);
    },
    [reverseGeocode],
  );

  const handleSelectPlace = async (item: PlaceSuggestion) => {
    const mainText =
      item.structured_formatting?.main_text || item.description.split(',')[0];
    const details = await getPlaceDetails(
      item.place_id,
      item.description,
      mainText,
    );
    if (details) {
      isInitialGpsPendingRef.current = false;
      const loc: LocationData = {
        address: details.name || details.address.split(',')[0],
        fullAddress: details.address,
        latitude: details.latitude,
        longitude: details.longitude,
        city: details.city || '',
        state: details.state || '',
        pincode: details.pincode || '',
      };
      setCurrentLocation(loc);
      setSearchQuery('');
      setSuggestions([]);
      setIsSearchingFocused(false);

      animateMapToRegion({
        latitude: details.latitude,
        longitude: details.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  const [isConfirming, setIsConfirming] = useState(false);
  const updateLocationMutation = useUpdateLocationMutation();

  const handleOpenDetailsModal = () => {
    if (
      !currentLocation ||
      !currentLocation.latitude ||
      currentLocation.latitude === 0
    ) {
      showAppAlert(
        'Invalid Location',
        'Valid address is not selected yet. Please search your location or select on map.',
      );
      return;
    }
    setFormAddressLine(
      currentLocation.fullAddress || currentLocation.address || '',
    );
    setFormVillage(
      currentLocation.addressLine ||
        currentLocation.address?.split(',')[0] ||
        '',
    );
    setFormCity(currentLocation.city || '');
    setFormState(currentLocation.state || '');
    setFormPincode(currentLocation.pincode || '');
    setIsDetailsModalVisible(true);
  };

  const handleSaveAddress = async () => {
    const finalTitle =
      selectedTag === 'Other' ? customTitle.trim() || 'Other' : selectedTag;

    const finalAddressLine =
      formAddressLine.trim() ||
      currentLocation.fullAddress ||
      currentLocation.address;
    if (!finalAddressLine) {
      showAppAlert(
        'Required Field',
        'Please enter address line / flat / house details.',
      );
      return;
    }

    const finalCity = formCity.trim() || currentLocation.city || 'City';
    const finalState = formState.trim() || currentLocation.state || 'State';
    const finalPincode = formPincode.trim() || currentLocation.pincode || '';
    const finalVillage =
      formVillage.trim() ||
      currentLocation.addressLine ||
      currentLocation.address?.split(',')[0] ||
      '';

    const isFromManageAddress = Boolean(route.params?.fromManageAddress);
    setIsConfirming(true);
    try {
      if (!isFromManageAddress) {
        await updateLocationMutation.mutateAsync({
          label: finalTitle,
          village: finalVillage || finalCity,
          city: finalCity,
          state: finalState,
          pincode: finalPincode,
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          currentLatitude: currentLocation.latitude,
          currentLongitude: currentLocation.longitude,
        });
      }

      await useAddressStore.getState().addAddress(
        {
          title: finalTitle,
          addressLine: finalAddressLine,
          fullAddress: finalAddressLine,
          label: finalTitle,
          village: finalVillage,
          city: finalCity,
          state: finalState,
          pincode: finalPincode,
          country: 'India',
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        },
        !isFromManageAddress,
      );

      setIsDetailsModalVisible(false);
      if (effectiveOnConfirm) {
        effectiveOnConfirm({
          ...currentLocation,
          address: finalTitle,
          fullAddress: finalAddressLine,
          city: finalCity,
          state: finalState,
          pincode: finalPincode,
        });
      } else if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (err: any) {
      console.log('[LocationAccessScreen] handleSaveAddress error:', err);
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <ScreenWrapper backgroundColor={theme.colors.headerCream}>
      <View style={styles.container}>
        <AppHeader
          title="Location access"
          showBack={Boolean(effectiveOnBack)}
          onBackPress={effectiveOnBack}
          backgroundColor="transparent"
        />

        <View style={styles.mapWrapper}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFill}
            initialRegion={INITIAL_MAP_CAMERA_REGION}
            onMapReady={() => {
              isMapReadyRef.current = true;
            }}
            onRegionChangeComplete={handleRegionChange}
            showsUserLocation={hasPermission}
            showsMyLocationButton={false}
            showsCompass={false}
            rotateEnabled={false}
            pitchEnabled={false}
            moveOnMarkerPress={false}
            toolbarEnabled={false}
          />

          <View pointerEvents="none" style={styles.pinAnchor}>
            <View style={styles.pinBadge}>
              <MapPinBadgeSvg
                width={28}
                height={28}
                color={theme.colors.purple}
              />
            </View>
          </View>

          <View style={styles.searchOverlayContainer}>
            <View style={styles.searchInputWrapper}>
              <SearchIconSvg
                width={18}
                height={18}
                color={theme.colors.gray}
                style={styles.searchIcon}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search location or village"
                placeholderTextColor={theme.colors.slateGray}
                value={searchQuery}
                onChangeText={text => {
                  setSearchQuery(text);
                  searchPlaces(text);
                }}
                onFocus={() => setIsSearchingFocused(true)}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Text style={styles.clearText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {isSearchingFocused && searchQuery.trim().length > 0 && (
              <View style={styles.suggestionsCard}>
                {isSearching ? (
                  <ActivityIndicator
                    size="small"
                    color={theme.colors.purple}
                    style={styles.searchLoader}
                  />
                ) : (
                  <FlatList
                    data={suggestions}
                    keyExtractor={item => item.place_id}
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.suggestionItem}
                        onPress={() => handleSelectPlace(item)}
                      >
                        <Text style={styles.suggestionMainText}>
                          {item.structured_formatting?.main_text ||
                            item.description}
                        </Text>
                        {item.structured_formatting?.secondary_text && (
                          <Text style={styles.suggestionSubText}>
                            {item.structured_formatting.secondary_text}
                          </Text>
                        )}
                      </TouchableOpacity>
                    )}
                  />
                )}
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.myLocationFab}
            activeOpacity={0.8}
            onPress={fetchGPS}
          >
            <TargetGpsIconSvg
              width={22}
              height={22}
              color={theme.colors.purple}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomCard}>
          <View style={styles.greenIconCircle}>
            <MapPinBadgeSvg
              width={24}
              height={24}
              color={theme.colors.vibrantGreen}
            />
          </View>

          <Text style={styles.locationTitle} numberOfLines={1}>
            {currentLocation.address}
          </Text>
          <Text style={styles.locationSubtitle}>
            {fetchingAddress
              ? 'Updating location...'
              : currentLocation.fullAddress || 'Selected service location'}
          </Text>

          <TouchableOpacity
            style={styles.editDetailsButton}
            activeOpacity={0.8}
            onPress={handleOpenDetailsModal}
          >
            <Text style={styles.editDetailsText}>
              ✏️ Edit House No., Pincode & Details
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            title="CONFIRM & ENTER DETAILS"
            onPress={handleOpenDetailsModal}
            isLoading={
              fetchingAddress ||
              isConfirming ||
              updateLocationMutation.isPending
            }
            style={styles.confirmButton}
          />

          <TouchableOpacity
            style={styles.adjustPinRow}
            activeOpacity={0.7}
            onPress={fetchGPS}
          >
            <Text style={styles.adjustPinText}>Move Map to Adjust Pin</Text>
          </TouchableOpacity>
        </View>

        <BottomSheet
          visible={isDetailsModalVisible}
          onClose={() => setIsDetailsModalVisible(false)}
          title="Enter Address Details"
          subtitle="Edit flat no., pincode, or label"
          showHandleBar={true}
          showCloseButton={true}
          closeOnBackdropPress={true}
          maxHeight="88%"
        >
          <AppText style={styles.fieldLabel}>Save address as</AppText>
          <View style={styles.tagRow}>
            {(['Home', 'Work', 'Other'] as const).map(tag => {
              const isTagActive = selectedTag === tag;
              const iconColor = isTagActive
                ? theme.colors.primaryPurple
                : theme.colors.gray;

              return (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagButton,
                    isTagActive && styles.tagButtonActive,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => {
                    setSelectedTag(tag);
                    if (tag !== 'Other') {
                      setCustomTitle(tag);
                    } else if (
                      customTitle === 'Home' ||
                      customTitle === 'Work'
                    ) {
                      setCustomTitle('');
                    }
                  }}
                >
                  <View style={styles.tagInnerRow}>
                    {tag === 'Home' && (
                      <HomeIconSvg
                        width={15}
                        height={15}
                        color={iconColor}
                        style={styles.tagIcon}
                      />
                    )}
                    {tag === 'Work' && (
                      <BriefcaseWorkIconSvg
                        width={15}
                        height={15}
                        color={iconColor}
                        style={styles.tagIcon}
                      />
                    )}
                    {tag === 'Other' && (
                      <LocationPinIconSvg
                        width={15}
                        height={15}
                        color={iconColor}
                        style={styles.tagIcon}
                      />
                    )}
                    <AppText
                      style={[
                        styles.tagText,
                        isTagActive && styles.tagTextActive,
                      ]}
                    >
                      {tag}
                    </AppText>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {selectedTag === 'Other' && (
            <View style={styles.inputGroup}>
              <AppText style={styles.fieldSubLabel}>Label / Title *</AppText>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Parents' House, Office, Gym"
                placeholderTextColor={theme.colors.slateGray}
                value={customTitle}
                onChangeText={setCustomTitle}
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <AppText style={styles.fieldSubLabel}>
              House / Flat / Road / Address Line *
            </AppText>
            <TextInput
              style={[styles.modalInput, styles.multilineInput]}
              placeholder="House/Flat No., Building name, Street"
              placeholderTextColor={theme.colors.slateGray}
              value={formAddressLine}
              onChangeText={setFormAddressLine}
              multiline
              numberOfLines={2}
            />
          </View>

          <View style={styles.inputGroup}>
            <AppText style={styles.fieldSubLabel}>
              Village / Area / Landmark
            </AppText>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Utkarsh Vihar / Rajpur"
              placeholderTextColor={theme.colors.slateGray}
              value={formVillage}
              onChangeText={setFormVillage}
            />
          </View>

          <View style={styles.rowInputs}>
            <View style={styles.halfInputGroupLeft}>
              <AppText style={styles.fieldSubLabel}>City *</AppText>
              <TextInput
                style={styles.modalInput}
                placeholder="City"
                placeholderTextColor={theme.colors.slateGray}
                value={formCity}
                onChangeText={setFormCity}
              />
            </View>
            <View style={styles.halfInputGroupRight}>
              <AppText style={styles.fieldSubLabel}>State *</AppText>
              <TextInput
                style={styles.modalInput}
                placeholder="State"
                placeholderTextColor={theme.colors.slateGray}
                value={formState}
                onChangeText={setFormState}
              />
            </View>
          </View>

          <View style={styles.rowInputs}>
            <View style={styles.halfInputGroupLeft}>
              <AppText style={styles.fieldSubLabel}>Pincode *</AppText>
              <TextInput
                style={styles.modalInput}
                placeholder="6-digit Pincode"
                placeholderTextColor={theme.colors.slateGray}
                keyboardType="numeric"
                maxLength={6}
                value={formPincode}
                onChangeText={setFormPincode}
              />
            </View>
            <View style={styles.halfInputGroupRight}>
              <AppText style={styles.fieldSubLabel}>Country</AppText>
              <TextInput
                style={[styles.modalInput, styles.disabledInput]}
                value="India"
                editable={false}
              />
            </View>
          </View>

          <PrimaryButton
            title="SAVE & PROCEED"
            onPress={handleSaveAddress}
            isLoading={isConfirming}
            style={styles.saveAddressButton}
          />
        </BottomSheet>
      </View>
    </ScreenWrapper>
  );
};
