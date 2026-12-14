import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Linking,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { ScreenWrapper } from '../../../components/layout';
import {
  BottomWave,
  AppHeader,
  AppText,
  AppButton,
  AppModal,
  RelationshipSelectModal,
} from '../../../components/common';
import { theme } from '../../../config/theme';
import { styles } from './styles';
import ChatBubbleIconSvg from '../../../assets/icons/chatBubbleIcon.svg';
import PhoneCallIconSvg from '../../../assets/icons/phoneCallIcon.svg';
import SmileFaceIconSvg from '../../../assets/icons/smileFaceIcon.svg';
import ClockIconSvg from '../../../assets/icons/clockIcon.svg';
import PlusIconSvg from '../../../assets/icons/plusIcon.svg';
import DeleteIconSvg from '../../../assets/icons/Delete.svg';
import EditIconSvg from '../../../assets/icons/Edit.svg';
import ChevronDownIconSvg from '../../../assets/icons/chevronDown.svg';

import {
  useSosContactsQuery,
  useSosHelplineQuery,
  useAddSosContactMutation,
  useUpdateSosContactMutation,
  useDeleteSosContactMutation,
  useTriggerSosMutation,
} from '../../../hooks';
import {
  EmergencyContact,
  TriggerSosData,
  AddEmergencyContactPayload,
  UpdateEmergencyContactPayload,
} from '../../../types/api/sosTypes';
import { getCurrentLocation } from '../../../utils/locationHelper';
import { cleanMobile, isValidEmail, isValidIndianMobile } from '../../../utils/validators';
import { getErrorMessage, showAppAlert } from '../../../utils/error';
import { formatDisplayMobile } from '../../../utils/formatters';

interface SosScreenProps {
  onBack?: () => void;
}

export const SosScreen: React.FC<SosScreenProps> = ({ onBack }) => {
  const {
    data: contactsResponse,
    isLoading: isContactsLoading,
    refetch: refetchContacts,
  } = useSosContactsQuery();

  const { data: helplineResponse, refetch: refetchHelpline } = useSosHelplineQuery();
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const addContactMutation = useAddSosContactMutation();
  const updateContactMutation = useUpdateSosContactMutation();
  const deleteContactMutation = useDeleteSosContactMutation();
  const triggerSosMutation = useTriggerSosMutation();

  const [isContactModalVisible, setIsContactModalVisible] = useState<boolean>(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);
  const [name, setName] = useState<string>('');
  const [mobile, setMobile] = useState<string>('');
  const [relationship, setRelationship] = useState<string>('');
  const [email, setEmail] = useState<string>('');

  const [nameError, setNameError] = useState<string>('');
  const [mobileError, setMobileError] = useState<string>('');
  const [emailError, setEmailError] = useState<string>('');
  const [serverError, setServerError] = useState<string>('');

  const [isRelationshipPickerVisible, setIsRelationshipPickerVisible] = useState<boolean>(false);

  const [isSosSuccessModalVisible, setIsSosSuccessModalVisible] = useState<boolean>(false);
  const [sosResult, setSosResult] = useState<TriggerSosData | null>(null);
  const [isTriggeringLocation, setIsTriggeringLocation] = useState<boolean>(false);

  const contactsData = contactsResponse?.data;
  const contacts: EmergencyContact[] = Array.isArray(contactsData?.contacts)
    ? contactsData.contacts
    : [];

  const canAddMore: boolean =
    contactsData?.canAddMore !== undefined
      ? contactsData.canAddMore
      : contacts.length < 2;

  const relationships: string[] = Array.isArray(contactsData?.relationships)
    ? contactsData.relationships
    : [];

  const helpline = helplineResponse?.data || {
    title: '',
    number: '',
    description: '',
  };

  const handleCallHelpline = (phoneNumber?: string) => {
    const targetNumber = phoneNumber?.trim();
    if (!targetNumber) return;
    Linking.openURL(`tel:${targetNumber}`).catch(() => {
      showAppAlert(
        'Emergency Helpline',
        `Please dial ${targetNumber} directly from your phone dialer.`,
      );
    });
  };

  const handleSendSOS = async () => {
    setIsTriggeringLocation(true);
    let coords: { latitude?: number; longitude?: number } = {};

    try {
      const position = await getCurrentLocation();
      if (position?.latitude && position?.longitude) {
        coords = {
          latitude: position.latitude,
          longitude: position.longitude,
        };
      }
    } catch (err) {
      console.log('[SosScreen] Could not fetch live location for SOS:', err);
    } finally {
      setIsTriggeringLocation(false);
    }

    try {
      const res = await triggerSosMutation.mutateAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
        message: 'Emergency SOS Triggered',
      });

      const data = res?.data;
      setSosResult(data || null);
      setIsSosSuccessModalVisible(true);
    } catch (err: any) {
      console.log('[SosScreen] Trigger SOS error:', err);
      const errMsg = getErrorMessage(err);
      if (errMsg) {
        showAppAlert('SOS Alert', errMsg, [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Call 112', onPress: () => handleCallHelpline('112') },
        ]);
      }
    }
  };

  const handleOpenAddModal = () => {
    setEditingContact(null);
    setName('');
    setMobile('');
    setRelationship('');
    setEmail('');
    setNameError('');
    setMobileError('');
    setEmailError('');
    setServerError('');
    setIsContactModalVisible(true);
  };

  const handleOpenEditModal = (contact: EmergencyContact) => {
    setEditingContact(contact);
    setName(contact.name || '');
    setMobile(cleanMobile(contact.mobile || ''));
    setRelationship(contact.relationship || '');
    setEmail(contact.email || '');
    setNameError('');
    setMobileError('');
    setEmailError('');
    setServerError('');
    setIsContactModalVisible(true);
  };

  const handleSaveContact = async () => {
    let hasError = false;
    setNameError('');
    setMobileError('');
    setEmailError('');
    setServerError('');

    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setNameError('Name must be at least 2 characters');
      hasError = true;
    }

    const trimmedMobile = mobile.trim();
    const cleanedDigits = cleanMobile(trimmedMobile);
    if (!isValidIndianMobile(cleanedDigits)) {
      setMobileError('Please enter a valid 10-digit mobile number (starting with 6-9)');
      hasError = true;
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !isValidEmail(trimmedEmail)) {
      setEmailError('Please enter a valid email address');
      hasError = true;
    }

    if (hasError) return;

    try {
      if (editingContact) {
        const changedFields: UpdateEmergencyContactPayload = {};
        if (trimmedName !== editingContact.name) {
          changedFields.name = trimmedName;
        }

        const currentContactMobileClean = cleanMobile(editingContact.mobile);
        if (cleanedDigits !== currentContactMobileClean) {
          changedFields.mobile = cleanedDigits;
        }

        const currentRel = editingContact.relationship || '';
        if (relationship && relationship !== currentRel) {
          changedFields.relationship = relationship;
        }

        const currentEmail = editingContact.email || '';
        if (trimmedEmail !== currentEmail) {
          if (trimmedEmail) {
            changedFields.email = trimmedEmail;
          }
        }

        if (Object.keys(changedFields).length === 0) {
          setIsContactModalVisible(false);
          return;
        }

        const contactId = editingContact.id || editingContact._id;
        if (!contactId) {
          setServerError('Invalid contact ID');
          return;
        }

        await updateContactMutation.mutateAsync({
          contactId,
          payload: changedFields,
        });
      } else {
        const newPayload: AddEmergencyContactPayload = {
          name: trimmedName,
          mobile: cleanedDigits,
        };
        if (relationship.trim()) {
          newPayload.relationship = relationship.trim();
        }
        if (trimmedEmail) {
          newPayload.email = trimmedEmail;
        }

        await addContactMutation.mutateAsync(newPayload);
      }

      setIsContactModalVisible(false);
    } catch (err: any) {
      console.log('[SosScreen] Save contact error:', err);
      const apiMessage = getErrorMessage(err);
      if (apiMessage) {
        setServerError(apiMessage);
      }
    }
  };

  const handleDeleteContact = (contact: EmergencyContact) => {
    const contactId = contact.id || contact._id;
    if (!contactId) return;

    showAppAlert(
      'Remove Contact',
      `Are you sure you want to remove ${contact.name} from your emergency contacts?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteContactMutation.mutateAsync(contactId);
            } catch (err: any) {
              console.log('[SosScreen] Delete contact error:', err);
            }
          },
        },
      ],
    );
  };

  const isSaving =
    addContactMutation.isPending || updateContactMutation.isPending;
  const isTriggering =
    isTriggeringLocation || triggerSosMutation.isPending;

  const activeHelplineNumber =
    typeof sosResult?.helpline === 'object'
      ? sosResult.helpline?.number || helpline.number || ''
      : typeof sosResult?.helpline === 'string'
        ? sosResult.helpline
        : helpline.number || '';

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      renderBackground={() => <BottomWave />}
    >
      <View style={styles.container}>
        <AppHeader
          title="SOS"
          onBackPress={onBack}
          backgroundColor={theme.colors.white}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isManualRefreshing}
              onRefresh={async () => {
                setIsManualRefreshing(true);
                try {
                  await Promise.all([refetchContacts(), refetchHelpline()]);
                } finally {
                  setIsManualRefreshing(false);
                }
              }}
              colors={[theme.colors.purple]}
              tintColor={theme.colors.purple}
            />
          }
        >
          <View style={styles.supportCard}>
            <AppText variant="subtitle" style={styles.supportTitle}>
              Need Support Right Now?
            </AppText>
            <AppText variant="caption" style={styles.supportSubtitle}>
              Support is just a click away.
            </AppText>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.sosButton}
              onPress={handleSendSOS}
              disabled={isTriggering}
            >
              {isTriggering ? (
                <ActivityIndicator size="small" color={theme.colors.white} />
              ) : (
                <>
                  <ChatBubbleIconSvg
                    width={18}
                    height={18}
                    color={theme.colors.white}
                  />
                  <AppText style={styles.sosButtonText}>Sent SOS Message</AppText>
                </>
              )}
            </TouchableOpacity>
          </View>

          <AppText variant="subtitle" style={styles.sectionTitle}>
            More Ways to Get Help
          </AppText>

          {Boolean(helpline.number || helpline.title) && (
            <View style={styles.crisisCard}>
              <View style={styles.iconBadgeBlue}>
                <PhoneCallIconSvg
                  width={20}
                  height={20}
                  color={theme.colors.blueText}
                />
              </View>
              <View style={styles.crisisContent}>
                <AppText style={styles.crisisTitle}>
                  {helpline.title}
                </AppText>
                {Boolean(helpline.description) && (
                  <AppText style={styles.crisisSubtitle}>
                    {helpline.description}
                  </AppText>
                )}
                {Boolean(helpline.number) && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleCallHelpline(helpline.number)}
                  >
                    <AppText style={styles.phoneText}>
                      {helpline.number.startsWith('+')
                        ? helpline.number
                        : `+${helpline.number}`}
                    </AppText>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          <View style={styles.courageCard}>
            <View style={styles.iconBadgePurple}>
              <SmileFaceIconSvg
                width={18}
                height={18}
                color={theme.colors.royalBlue}
              />
            </View>
            <AppText style={styles.courageText}>
              Reaching out is a sign of courage. Thousands of people take this
              step every day—so can you.
            </AppText>
          </View>

          <View style={styles.momentCard}>
            <View style={styles.iconBadgeSmallMint}>
              <ClockIconSvg
                width={18}
                height={18}
                color={theme.colors.blueText}
              />
            </View>
            <View style={styles.momentContent}>
              <AppText style={styles.momentTitle}>Take a Moment</AppText>
              <AppText style={styles.momentText}>
                This is your time to slow down—breathe in, hold, and gently
                release.
              </AppText>
            </View>
          </View>

          <View style={styles.familyCard}>
            <View style={styles.familyHeaderRow}>
              <AppText style={styles.familyTitle}>
                Emergency Contacts
              </AppText>
              {canAddMore && contacts.length < 2 && (
                <TouchableOpacity
                  style={styles.addNumberBtn}
                  activeOpacity={0.8}
                  onPress={handleOpenAddModal}
                >
                  <PlusIconSvg
                    width={13}
                    height={13}
                    color={theme.colors.greenIcon}
                  />
                  <AppText style={styles.addNumberBtnText}>Add Number</AppText>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.numbersList}>
              {isContactsLoading ? (
                <View style={styles.emptyNumbersContainer}>
                  <ActivityIndicator size="small" color={theme.colors.purple} />
                </View>
              ) : contacts.length > 0 ? (
                contacts.map((contact, idx) => {
                  const initials = (contact.name || 'E')
                    .trim()
                    .split(/\s+/)
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <View
                      key={contact.id || contact._id || String(idx)}
                      style={[
                        styles.numberItem,
                        idx < contacts.length - 1 && styles.numberItemBorder,
                      ]}
                    >
                      <View style={styles.avatarCircle}>
                        <AppText style={styles.avatarCircleText}>{initials}</AppText>
                      </View>
                      <View style={styles.contactDetails}>
                        <View style={styles.contactNameRow}>
                          <AppText style={styles.contactNameText}>
                            {contact.name}
                          </AppText>
                          {!!contact.relationship && (
                            <View style={styles.relationshipTag}>
                              <AppText style={styles.relationshipTagText}>
                                {contact.relationship}
                              </AppText>
                            </View>
                          )}
                        </View>
                        <AppText style={styles.numberText}>
                          {formatDisplayMobile(contact.mobile) || contact.mobile}
                        </AppText>
                        {!!contact.email && (
                          <AppText style={styles.contactEmailText}>
                            {contact.email}
                          </AppText>
                        )}
                      </View>

                      <View style={styles.contactActionsRow}>
                        <TouchableOpacity
                          onPress={() => handleOpenEditModal(contact)}
                          style={styles.actionBtn}
                          activeOpacity={0.7}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <EditIconSvg
                            width={15}
                            height={15}
                            color={theme.colors.slateMuted}
                          />
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => handleDeleteContact(contact)}
                          style={styles.deleteBtn}
                          activeOpacity={0.7}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <DeleteIconSvg
                            width={15}
                            height={15}
                            color={theme.colors.red}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyNumbersContainer}>
                  <AppText style={styles.emptyNumbersText}>
                    No emergency contacts added yet. Add up to 2 contacts to keep
                    them notified.
                  </AppText>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </View>

      <AppModal
        visible={isContactModalVisible}
        onClose={() => setIsContactModalVisible(false)}
        title={editingContact ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
        footer={
          <View style={styles.modalFooterRow}>
            <AppButton
              title="Cancel"
              variant="outline"
              onPress={() => setIsContactModalVisible(false)}
              style={styles.modalHalfBtn}
            />
            <AppButton
              title={
                isSaving
                  ? 'Saving...'
                  : editingContact
                    ? 'Save Changes'
                    : 'Add Contact'
              }
              variant="primary"
              disabled={isSaving}
              onPress={handleSaveContact}
              style={styles.modalHalfBtn}
            />
          </View>
        }
      >
        <View style={styles.modalBody}>
          {!!serverError && (
            <View style={styles.globalErrorBanner}>
              <AppText style={styles.globalErrorText}>{serverError}</AppText>
            </View>
          )}

          <View style={styles.inputGroup}>
            <AppText style={styles.inputLabel}>Full Name *</AppText>
            <TextInput
              style={[styles.textInput, !!nameError && styles.inputErrorBorder]}
              placeholder="e.g. John Doe"
              placeholderTextColor={theme.colors.slateMuted}
              value={name}
              onChangeText={(txt) => {
                setName(txt);
                if (nameError) setNameError('');
                if (serverError) setServerError('');
              }}
              maxLength={60}
            />
            {!!nameError && <AppText style={styles.errorText}>{nameError}</AppText>}
          </View>

          <View style={styles.inputGroup}>
            <AppText style={styles.inputLabel}>Mobile Number *</AppText>
            <View
              style={[
                styles.inputContainer,
                !!mobileError && styles.inputErrorBorder,
              ]}
            >
              <AppText style={styles.countryCodeText}>+91</AppText>
              <TextInput
                style={styles.phoneInput}
                placeholder="9876543210"
                placeholderTextColor={theme.colors.slateMuted}
                keyboardType="number-pad"
                value={mobile}
                onChangeText={(txt) => {
                  const cleaned = cleanMobile(txt, mobile);
                  setMobile(cleaned);
                  if (mobileError) setMobileError('');
                  if (serverError) setServerError('');
                }}
                maxLength={18}
              />
            </View>
            {!!mobileError && (
              <AppText style={styles.errorText}>{mobileError}</AppText>
            )}
          </View>

          <View style={styles.inputGroup}>
            <AppText style={styles.inputLabel}>
              Relationship <AppText style={styles.optionalLabel}>(Optional)</AppText>
            </AppText>
            <TouchableOpacity
              style={styles.dropdownSelector}
              activeOpacity={0.7}
              onPress={() => setIsRelationshipPickerVisible(true)}
            >
              <AppText
                style={
                  relationship
                    ? styles.dropdownSelectorText
                    : styles.dropdownPlaceholderText
                }
              >
                {relationship || 'Select Relationship'}
              </AppText>
              <ChevronDownIconSvg
                width={16}
                height={16}
                color={theme.colors.slateMuted}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <AppText style={styles.inputLabel}>
              Email Address <AppText style={styles.optionalLabel}>(Optional)</AppText>
            </AppText>
            <TextInput
              style={[styles.textInput, !!emailError && styles.inputErrorBorder]}
              placeholder="name@example.com"
              placeholderTextColor={theme.colors.slateMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(txt) => {
                setEmail(txt);
                if (emailError) setEmailError('');
                if (serverError) setServerError('');
              }}
              maxLength={80}
            />
            {!!emailError && (
              <AppText style={styles.errorText}>{emailError}</AppText>
            )}
          </View>
        </View>
      </AppModal>

      <RelationshipSelectModal
        visible={isRelationshipPickerVisible}
        options={relationships.length > 0 ? relationships : undefined}
        selectedRelationship={relationship}
        onSelect={(rel) => {
          setRelationship(rel);
          setIsRelationshipPickerVisible(false);
        }}
        onClose={() => setIsRelationshipPickerVisible(false)}
      />

      <AppModal
        visible={isSosSuccessModalVisible}
        onClose={() => setIsSosSuccessModalVisible(false)}
        title="Emergency Alert Active"
        footer={
          <View style={styles.modalFooterRow}>
            <AppButton
              title="Close"
              variant="outline"
              onPress={() => setIsSosSuccessModalVisible(false)}
              style={styles.modalHalfBtn}
            />
            {Boolean(activeHelplineNumber) && (
              <AppButton
                title={`Call ${activeHelplineNumber}`}
                variant="primary"
                leftIcon={
                  <PhoneCallIconSvg
                    width={16}
                    height={16}
                    color={theme.colors.white}
                  />
                }
                onPress={() => {
                  setIsSosSuccessModalVisible(false);
                  handleCallHelpline(activeHelplineNumber);
                }}
                style={styles.modalHalfBtn}
              />
            )}
          </View>
        }
      >
        <View style={styles.sosActiveModalBody}>
          <View style={styles.sosActiveBadge}>
            <AppText style={styles.sosActiveBadgeText}>
              {sosResult?.alreadyActive ? 'ALERT ALREADY ACTIVE' : 'SOS TRIGGERED'}
            </AppText>
          </View>

          <AppText style={styles.sosActiveMessage}>
            {sosResult?.alreadyActive
              ? 'Your SOS alert is already active (triggered within the last 2 minutes). Emergency response and helpline are on standby.'
              : sosResult?.smsEnabled
                ? 'Your emergency contacts have been messaged with your details and live map location.'
                : 'Support has been alerted. Our crisis helpline is on standby to assist you immediately.'}
          </AppText>

          <View style={styles.sosHelplineBox}>
            <AppText style={styles.sosHelplineTitle}>
              {typeof sosResult?.helpline === 'object'
                ? sosResult.helpline?.title || helpline.title
                : helpline.title}
            </AppText>
            <AppText style={styles.sosHelplineDesc}>
              {typeof sosResult?.helpline === 'object'
                ? sosResult.helpline?.description || helpline.description
                : helpline.description}
            </AppText>
            <TouchableOpacity
              style={styles.callNowBtn}
              activeOpacity={0.8}
              onPress={() => handleCallHelpline(activeHelplineNumber)}
            >
              <PhoneCallIconSvg
                width={16}
                height={16}
                color={theme.colors.white}
              />
              <AppText style={styles.callNowBtnText}>
                Call {activeHelplineNumber}
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </AppModal>
    </ScreenWrapper>
  );
};
