import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenWrapper } from '../../../components/layout';
import { AppHeader, AppText, BottomSheet } from '../../../components/common';
import { theme } from '../../../config/theme';
import { showAppAlert } from '../../../utils/error';
import {
  useAddressStore,
  SavedAddress,
  mapBackendToSavedAddress,
} from '../../../store/useAddressStore';
import {
  useAddressesQuery,
  useSetDefaultAddressMutation,
  useDeleteAddressMutation,
  useUpdateAddressMutation,
} from '../../../hooks';
import TargetGpsIconSvg from '../../../assets/icons/targetGpsIcon.svg';
import ChevronRightSvg from '../../../assets/icons/chevronRight.svg';
import HomeIconSvg from '../../../assets/icons/home.svg';
import BriefcaseWorkIconSvg from '../../../assets/icons/briefcaseWorkIcon.svg';
import LocationPinIconSvg from '../../../assets/icons/locationPinIcon.svg';
import { styles } from './styles';

interface EditAddressModalProps {
  visible: boolean;
  address: SavedAddress | null;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    addressLine: string;
    village: string;
    city: string;
    state: string;
    pincode: string;
  }) => Promise<void>;
}

const EditAddressModal: React.FC<EditAddressModalProps> = ({
  visible,
  address,
  onClose,
  onSave,
}) => {
  const [selectedTag, setSelectedTag] = useState<'Home' | 'Work' | 'Other'>(
    'Home',
  );
  const [customTitle, setCustomTitle] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [village, setVillage] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (address) {
      const isPredefined = address.title === 'Home' || address.title === 'Work';
      setSelectedTag(
        isPredefined ? (address.title as 'Home' | 'Work') : 'Other',
      );
      setCustomTitle(isPredefined ? '' : address.title || '');
      setAddressLine(address.addressLine || address.fullAddress || '');
      setVillage(address.village || '');
      setCity(address.city || '');
      setState(address.state || '');
      setPincode(address.pincode || '');
    }
  }, [address]);

  const handleSave = async () => {
    if (!addressLine.trim()) {
      showAppAlert(
        'Required Field',
        'Please enter address line / flat / house details.',
      );
      return;
    }
    const finalTitle =
      selectedTag === 'Other' ? customTitle.trim() || 'Other' : selectedTag;

    setIsSaving(true);
    try {
      await onSave({
        title: finalTitle,
        addressLine: addressLine.trim(),
        village: village.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
      });
      onClose();
    } catch (err: any) {
      console.log('[EditAddressModal] Save error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!visible || !address) return null;

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Edit Address"
      subtitle="Update address details and label"
      showHandleBar={true}
      showCloseButton={true}
      closeOnBackdropPress={true}
      maxHeight="88%"
      footer={
        <View style={styles.modalActions}>
          <TouchableOpacity
            style={[styles.modalButton, styles.modalButtonCancel]}
            onPress={onClose}
            disabled={isSaving}
            activeOpacity={0.7}
          >
            <AppText style={styles.modalButtonCancelText}>Cancel</AppText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modalButton, styles.modalButtonSave]}
            onPress={handleSave}
            disabled={isSaving || !addressLine.trim()}
            activeOpacity={0.8}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={theme.colors.white} />
            ) : (
              <AppText style={styles.modalButtonSaveText}>Save</AppText>
            )}
          </TouchableOpacity>
        </View>
      }
    >
      <AppText style={styles.fieldSubLabel}>Save address as</AppText>
      <View style={styles.tagRow}>
        {(['Home', 'Work', 'Other'] as const).map(tag => {
          const isTagActive = selectedTag === tag;
          const iconColor = isTagActive
            ? theme.colors.primaryPurple
            : theme.colors.gray;

          return (
            <TouchableOpacity
              key={tag}
              style={[styles.tagButton, isTagActive && styles.tagButtonActive]}
              activeOpacity={0.8}
              onPress={() => {
                setSelectedTag(tag);
                if (tag !== 'Other') {
                  setCustomTitle(tag);
                } else if (customTitle === 'Home' || customTitle === 'Work') {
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
                    style={{ marginRight: 6 }}
                  />
                )}
                {tag === 'Work' && (
                  <BriefcaseWorkIconSvg
                    width={15}
                    height={15}
                    color={iconColor}
                    style={{ marginRight: 6 }}
                  />
                )}
                {tag === 'Other' && (
                  <LocationPinIconSvg
                    width={15}
                    height={15}
                    color={iconColor}
                    style={{ marginRight: 6 }}
                  />
                )}
                <AppText
                  style={[styles.tagText, isTagActive && styles.tagTextActive]}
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
            style={styles.modalInputSingle}
            placeholder="e.g. Parents' House, Office, Gym"
            placeholderTextColor={theme.colors.gray}
            value={customTitle}
            onChangeText={setCustomTitle}
          />
        </View>
      )}

      <View style={styles.inputGroup}>
        <AppText style={styles.fieldSubLabel}>Address Line *</AppText>
        <TextInput
          style={[styles.modalInput, { minHeight: 60 }]}
          value={addressLine}
          onChangeText={setAddressLine}
          placeholder="Enter full address line"
          placeholderTextColor={theme.colors.gray}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.inputGroup}>
        <AppText style={styles.fieldSubLabel}>
          Village / Area / Landmark
        </AppText>
        <TextInput
          style={styles.modalInputSingle}
          value={village}
          onChangeText={setVillage}
          placeholder="Village / Area"
          placeholderTextColor={theme.colors.gray}
        />
      </View>

      <View style={styles.rowInputs}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
          <AppText style={styles.fieldSubLabel}>City *</AppText>
          <TextInput
            style={styles.modalInputSingle}
            value={city}
            onChangeText={setCity}
            placeholder="City"
            placeholderTextColor={theme.colors.gray}
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
          <AppText style={styles.fieldSubLabel}>State *</AppText>
          <TextInput
            style={styles.modalInputSingle}
            value={state}
            onChangeText={setState}
            placeholder="State"
            placeholderTextColor={theme.colors.gray}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <AppText style={styles.fieldSubLabel}>Pincode *</AppText>
        <TextInput
          style={styles.modalInputSingle}
          value={pincode}
          onChangeText={setPincode}
          placeholder="6-digit Pincode"
          placeholderTextColor={theme.colors.gray}
          keyboardType="numeric"
          maxLength={6}
        />
      </View>
    </BottomSheet>
  );
};

export const ManageAddressScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const addresses = useAddressStore(state => state.addresses);
  const defaultAddressId = useAddressStore(state => state.defaultAddressId);
  const initialize = useAddressStore(state => state.initialize);

  const {
    data: addressQueryData,
    isLoading: isQueryLoading,
    isRefetching,
    refetch,
  } = useAddressesQuery();

  const setDefaultMutation = useSetDefaultAddressMutation();
  const deleteMutation = useDeleteAddressMutation();
  const updateMutation = useUpdateAddressMutation();

  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(
    null,
  );

  useEffect(() => {
    initialize();
  }, [initialize]);

  useFocusEffect(
    useCallback(() => {
      if (!editingAddress) {
        refetch();
      }
    }, [refetch, editingAddress]),
  );

  const activeDefaultId =
    defaultAddressId || addresses.find(a => a.isDefault)?.id || '';

  useEffect(() => {
    if (addressQueryData?.data && Array.isArray(addressQueryData.data)) {
      const mapped = addressQueryData.data.map(mapBackendToSavedAddress);
      const defaultItem = mapped.find(a => a.isDefault) || mapped[0];
      useAddressStore.setState({
        addresses: mapped,
        defaultAddressId: defaultItem?.id || '',
        isInitialized: true,
      });
    }
  }, [addressQueryData]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleSelectDefault = async (address: SavedAddress) => {
    if (address.id === activeDefaultId || setDefaultMutation.isPending) return;
    try {
      await setDefaultMutation.mutateAsync(address.id);
    } catch (err: any) {
      console.log('[ManageAddressScreen] Error setting default address:', err);
    }
  };

  const handleRemove = (address: SavedAddress) => {
    if (address.id === activeDefaultId) {
      return;
    }

    if (addresses.length <= 1) {
      return;
    }

    showAppAlert(
      'Remove Address',
      `Are you sure you want to remove "${address.title || 'this address'}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(address.id);
            } catch (err: any) {
              console.log('[ManageAddressScreen] Error deleting address:', err);
            }
          },
        },
      ],
    );
  };

  const handleOpenEdit = (address: SavedAddress) => {
    setEditingAddress(address);
  };

  const handleSaveEdit = async (payload: {
    title: string;
    addressLine: string;
    village: string;
    city: string;
    state: string;
    pincode: string;
  }) => {
    if (!editingAddress) return;
    try {
      await updateMutation.mutateAsync({
        addressId: editingAddress.id,
        payload: {
          title: payload.title,
          addressLine: payload.addressLine,
          village: payload.village || editingAddress.village || '',
          city: payload.city || editingAddress.city || '',
          state: payload.state || editingAddress.state || '',
          pincode: payload.pincode || editingAddress.pincode || '',
          country: editingAddress.country || 'India',
          latitude: editingAddress.latitude,
          longitude: editingAddress.longitude,
        },
      });
      setEditingAddress(null);
    } catch (err: any) {
      console.log('[ManageAddressScreen] Error updating address:', err);
    }
  };

  const handleAddNewLocation = () => {
    navigation.navigate('LocationAccess', { fromManageAddress: true });
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right']}
    >
      <AppHeader
        title="Manage Address"
        onBackPress={() => navigation.goBack()}
        backgroundColor={theme.colors.white}
        borderBottomWidth={1}
        borderBottomColor={theme.colors.borderLight}
        centerTitle={false}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            colors={[theme.colors.primaryPurple]}
            tintColor={theme.colors.primaryPurple}
          />
        }
      >
        <AppText style={styles.sectionTitle}>Your Address</AppText>

        {isQueryLoading && addresses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator
              size="large"
              color={theme.colors.primaryPurple}
            />
          </View>
        ) : addresses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AppText style={styles.emptyText}>No saved addresses found</AppText>
          </View>
        ) : (
          addresses.map(address => {
            const isSelected = address.id === activeDefaultId;

            return (
              <TouchableOpacity
                key={address.id}
                style={[
                  styles.addressCard,
                  isSelected && styles.addressCardSelected,
                ]}
                activeOpacity={0.9}
                onPress={() => handleSelectDefault(address)}
                disabled={isSelected}
              >
                <View style={styles.cardMainRow}>
                  <TouchableOpacity
                    style={[
                      styles.radioOuter,
                      isSelected && styles.radioOuterActive,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => handleSelectDefault(address)}
                    disabled={isSelected}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </TouchableOpacity>

                  <View style={styles.cardContent}>
                    <View style={styles.cardHeaderRow}>
                      <AppText style={styles.addressTitle}>
                        {address.title || 'Home'}
                      </AppText>
                      {isSelected && (
                        <View style={styles.defaultBadge}>
                          <AppText style={styles.defaultBadgeText}>
                            Default
                          </AppText>
                        </View>
                      )}
                    </View>

                    <AppText style={styles.fullAddressText}>
                      {address.fullAddress || address.addressLine}
                    </AppText>

                    <View style={styles.cardActionsRow}>
                      <TouchableOpacity
                        style={styles.actionPillButton}
                        activeOpacity={0.7}
                        onPress={() => handleOpenEdit(address)}
                      >
                        <AppText style={styles.actionPillText}>Edit</AppText>
                      </TouchableOpacity>

                      {!isSelected && (
                        <TouchableOpacity
                          style={styles.actionPillButton}
                          activeOpacity={0.7}
                          onPress={() => handleRemove(address)}
                          disabled={deleteMutation.isPending}
                        >
                          <AppText style={styles.actionPillText}>
                            Remove
                          </AppText>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.fixedBottomButton,
          { paddingBottom: Math.max(insets.bottom, 60) },
        ]}
        activeOpacity={0.85}
        onPress={handleAddNewLocation}
      >
        <View style={styles.addLocationLeft}>
          <TargetGpsIconSvg width={20} height={20} color={theme.colors.white} />
          <AppText style={styles.addLocationText}>Add a new location</AppText>
        </View>
        <ChevronRightSvg width={18} height={18} color={theme.colors.white} />
      </TouchableOpacity>

      <EditAddressModal
        visible={Boolean(editingAddress)}
        address={editingAddress}
        onClose={() => setEditingAddress(null)}
        onSave={handleSaveEdit}
      />
    </ScreenWrapper>
  );
};

export default ManageAddressScreen;
