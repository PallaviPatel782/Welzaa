import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
  Image,
  Modal,
  Linking,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, useIsFocused } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { ScreenWrapper } from '../../../../components/layout';
import { AppText, AppGradientBackground, AppHeader } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import {
  useChatHistoryQuery,
  useSendChatMessageMutation,
  useUploadChatAttachmentMutation,
} from '../../../../hooks';
import { chatService } from '../../../../services/chatService';
import useAuthStore from '../../../../store/useAuthStore';
import { ChatAttachmentFile, ChatMessageItem } from '../../../../types/api/chatTypes';
import { resolveImageUrl } from '../../../../utils/formatters';
import { showApiToast } from '../../../../utils/error';
import SendIconSvg from '../../../../assets/icons/sendIcon.svg';
import PlusIconSvg from '../../../../assets/icons/plusIcon.svg';
import CloseIconSvg from '../../../../assets/icons/closeIcon.svg';
import DocumentIconSvg from '../../../../assets/icons/documentIcon.svg';
import { styles } from './styles';

const IMAGE_EXT_REGEX = /\.(jpe?g|png|gif|webp|bmp|heic)(\?.*)?$/i;

const formatMessageTime = (rawTime?: string): string => {
  if (!rawTime) return '';
  try {
    const d = new Date(rawTime);
    if (isNaN(d.getTime())) return rawTime;
    return d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '';
  }
};

const isCustomerSender = (msg: ChatMessageItem, currentUserId?: string): boolean => {
  const roleRaw =
    msg.senderModel ||
    msg.senderRole ||
    msg.senderType ||
    msg.role ||
    (typeof msg.sender === 'object' && msg.sender ? msg.sender.role : '') ||
    (typeof msg.sender === 'string' && !/^[0-9a-fA-F]{24}$/.test(msg.sender) ? msg.sender : '') ||
    '';
  const normalizedRole = String(roleRaw).toLowerCase().trim();

  if (normalizedRole === 'customer' || normalizedRole === 'user' || normalizedRole === 'client') {
    return true;
  }
  if (normalizedRole === 'expert' || normalizedRole === 'doctor' || normalizedRole === 'counselor') {
    return false;
  }

  const msgSenderId =
    msg.senderId ||
    (typeof msg.sender === 'string'
      ? msg.sender
      : msg.sender && typeof msg.sender === 'object'
        ? msg.sender._id || msg.sender.id
        : '');

  if (currentUserId && msgSenderId) {
    return String(msgSenderId) === String(currentUserId);
  }
  return false;
};

const getAttachmentFilename = (url: string, explicitName?: string | null): string => {
  if (explicitName) return explicitName;
  try {
    const clean = url.split('?')[0];
    const name = clean.split('/').pop();
    return name || 'Attachment';
  } catch {
    return 'Attachment';
  }
};

export const SessionChatScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const isFocused = useIsFocused();

  const storeUser = useAuthStore((state) => state.user);
  const currentUserId = storeUser?.id || (storeUser as any)?._id;

  const session = route.params?.session || {};
  const doctorName =
    route.params?.doctorName || session.doctorName || session.expert?.name || 'Expert';

  const bookingId: string =
    route.params?.bookingId ||
    session?.id ||
    session?._id ||
    session?.sessionId ||
    session?.bookingId ||
    '';

  const [inputText, setInputText] = useState('');
  const [selectedAttachment, setSelectedAttachment] = useState<ChatAttachmentFile | null>(null);
  const [olderMessages, setOlderMessages] = useState<ChatMessageItem[]>([]);
  const [loadedPages, setLoadedPages] = useState(1);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  const {
    data: chatResponse,
    isLoading,
    error: chatError,
    refetch,
  } = useChatHistoryQuery(bookingId, {
    page: 1,
    limit: 50,
    enabled: Boolean(bookingId),
    refetchInterval: isFocused ? 3000 : false,
  });

  const sendMessageMutation = useSendChatMessageMutation();
  const uploadAttachmentMutation = useUploadChatAttachmentMutation();

  const isBusySending =
    sendMessageMutation.isPending || uploadAttachmentMutation.isPending;

  const historyData = chatResponse?.data;
  const isAccessBlocked =
    chatError?.statusCode === 403 ||
    chatError?.statusCode === 400 ||
    chatError?.statusCode === 404 ||
    historyData?.chatExpired === true ||
    historyData?.canSend === false;

  const totalPages = historyData?.totalPages ?? 1;

  const messages = useMemo(() => {
    const latest = Array.isArray(historyData?.messages) ? historyData.messages : [];
    const byId = new Map<string, ChatMessageItem>();

    [...olderMessages, ...latest].forEach((m, idx) => {
      const key = m.id || m._id || `idx_${idx}`;
      byId.set(key, m);
    });

    return Array.from(byId.values()).sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (!isNaN(ta) && !isNaN(tb) && ta !== tb) {
        return ta - tb;
      }
      return 0;
    });
  }, [historyData?.messages, olderMessages]);

  const hasMoreHistory =
    Boolean(historyData?.hasMore) ||
    totalPages > loadedPages ||
    (typeof historyData?.total === 'number' && messages.length < historyData.total);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setAndroidKeyboardHeight(e.endCoordinates.height);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleLoadEarlier = useCallback(async () => {
    if (!bookingId || isLoadingOlder || !hasMoreHistory) return;
    const nextPage = loadedPages + 1;
    setIsLoadingOlder(true);
    try {
      const res = await chatService.getChatHistory(bookingId, nextPage, 50);
      const fetched = res?.data?.messages || [];
      if (fetched.length > 0) {
        setOlderMessages((prev) => [...fetched, ...prev]);
        setLoadedPages(nextPage);
      }
    } catch (err: any) {
      showApiToast('error', err?.message || 'Unable to load earlier messages.');
    } finally {
      setIsLoadingOlder(false);
    }
  }, [bookingId, isLoadingOlder, hasMoreHistory, loadedPages]);

  const handlePickAttachment = async () => {
    if (isBusySending || isAccessBlocked || !bookingId) return;
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1600,
        maxHeight: 1600,
        selectionLimit: 1,
      });

      const asset = result.assets?.[0];
      if (asset?.uri) {
        setSelectedAttachment({
          uri: asset.uri,
          name: asset.fileName || asset.uri.split('/').pop() || `image_${Date.now()}.jpg`,
          type: asset.type || 'image/jpeg',
        });
      }
    } catch (err) {
      console.warn('[SessionChat] Image picker error:', err);
      showApiToast('error', 'Could not select image.');
    }
  };

  const handleSendMessage = async () => {
    const trimmedText = inputText.trim();
    if ((!trimmedText && !selectedAttachment) || isBusySending || isAccessBlocked || !bookingId) {
      return;
    }

    const attachmentToUpload = selectedAttachment;
    setInputText('');
    setSelectedAttachment(null);

    try {
      let uploadedAttachmentUrl: string | undefined;

      if (attachmentToUpload) {
        const uploadRes = await uploadAttachmentMutation.mutateAsync({
          bookingId,
          file: attachmentToUpload,
        });
        uploadedAttachmentUrl = uploadRes?.data?.attachmentUrl;
        if (!uploadedAttachmentUrl) {
          throw new Error('Attachment upload did not return a file URL.');
        }
      }

      await sendMessageMutation.mutateAsync({
        bookingId,
        ...(trimmedText ? { message: trimmedText, text: trimmedText } : {}),
        ...(uploadedAttachmentUrl ? { attachmentUrl: uploadedAttachmentUrl } : {}),
      });

      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 150);
    } catch {
      if (trimmedText) {
        setInputText((curr) => curr || trimmedText);
      }
      if (attachmentToUpload) {
        setSelectedAttachment((curr) => curr || attachmentToUpload);
      }
    }
  };

  const handleOpenAttachment = (url: string) => {
    Linking.openURL(url).catch(() => {
      showApiToast('error', 'Unable to open attachment.');
    });
  };

  const canSend =
    Boolean(bookingId) &&
    !isAccessBlocked &&
    !isBusySending &&
    (inputText.trim().length > 0 || selectedAttachment !== null);

  return (
    <ScreenWrapper
      backgroundColor="transparent"
      edges={['top', 'left', 'right', 'bottom']}
      renderBackground={() => <AppGradientBackground />}
    >
      <AppHeader
        title={`Chat with ${doctorName}`}
        onBackPress={() => navigation.goBack()}
        backgroundColor="transparent"
      />

      <KeyboardAvoidingView
        style={[
          styles.keyboardView,
          Platform.OS === 'android' &&
            androidKeyboardHeight > 0 && { paddingBottom: androidKeyboardHeight },
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.chatScrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          refreshControl={
            <RefreshControl
              refreshing={isManualRefreshing}
              onRefresh={async () => {
                setIsManualRefreshing(true);
                try {
                  await refetch();
                } finally {
                  setIsManualRefreshing(false);
                }
              }}
              colors={[theme.colors.purple]}
              tintColor={theme.colors.purple}
            />
          }
        >
          <View style={styles.heroContainer}>
            <AppText variant="hero" align="center" style={styles.heroTitle}>
              Chat with {doctorName}
            </AppText>
            <AppText
              variant="caption"
              align="center"
              color={theme.colors.gray}
              style={styles.heroSubtitle}
            >
              Consultation Messages
            </AppText>
          </View>

          {!bookingId ? (
            <View style={styles.centerStateContainer}>
              <AppText style={styles.stateTitle}>Booking Unavailable</AppText>
              <AppText style={styles.stateSubtitle}>
                Missing booking ID. Please reopen chat from your session details.
              </AppText>
            </View>
          ) : isLoading ? (
            <View style={styles.centerStateContainer}>
              <ActivityIndicator size="large" color={theme.colors.purple} />
              <AppText style={[styles.stateSubtitle, { marginTop: 12 }]}>
                Loading chat history...
              </AppText>
            </View>
          ) : chatError && messages.length === 0 ? (
            <View style={styles.centerStateContainer}>
              <AppText style={styles.stateTitle}>
                {chatError.statusCode === 403
                  ? 'Chat Window Unavailable'
                  : 'Unable to Load Chat'}
              </AppText>
              <AppText style={styles.stateSubtitle}>
                {chatError.message || 'Please try again in a moment.'}
              </AppText>
              {chatError.statusCode !== 403 && chatError.statusCode !== 404 && (
                <TouchableOpacity
                  style={styles.retryBtn}
                  activeOpacity={0.85}
                  onPress={() => refetch()}
                >
                  <AppText style={styles.retryBtnText}>Retry</AppText>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.chatList}>
              {hasMoreHistory && (
                <TouchableOpacity
                  style={styles.loadEarlierBtn}
                  activeOpacity={0.8}
                  disabled={isLoadingOlder}
                  onPress={handleLoadEarlier}
                >
                  {isLoadingOlder ? (
                    <ActivityIndicator size="small" color={theme.colors.purple} />
                  ) : (
                    <AppText style={styles.loadEarlierText}>Load earlier messages</AppText>
                  )}
                </TouchableOpacity>
              )}

              {messages.length === 0 ? (
                <View style={styles.centerStateContainer}>
                  <AppText style={styles.stateTitle}>Start Your Consultation</AppText>
                  <AppText style={styles.stateSubtitle}>
                    Send a message or attach an image to share with {doctorName}.
                  </AppText>
                </View>
              ) : (
                messages.map((msg) => {
                  const isMine = isCustomerSender(msg, currentUserId);
                  const msgText = (msg.message || msg.text || msg.content || '').trim();
                  const fullAttachmentUrl = msg.attachmentUrl
                    ? resolveImageUrl(msg.attachmentUrl)
                    : null;
                  const isImageAttachment = Boolean(
                    fullAttachmentUrl &&
                      (IMAGE_EXT_REGEX.test(fullAttachmentUrl) ||
                        msg.attachmentType?.toLowerCase().startsWith('image')),
                  );
                  const formattedTime = formatMessageTime(
                    msg.createdAt || msg.timestamp || msg.sentAt,
                  );

                  return (
                    <View
                      key={msg.id}
                      style={isMine ? styles.userMessageRow : styles.aiMessageRow}
                    >
                      <View style={isMine ? styles.userBubble : styles.aiBubble}>
                        {fullAttachmentUrl && isImageAttachment && (
                          <TouchableOpacity
                            activeOpacity={0.88}
                            onPress={() => setPreviewImageUrl(fullAttachmentUrl)}
                          >
                            <Image
                              source={{ uri: fullAttachmentUrl }}
                              style={styles.attachmentImage}
                              resizeMode="cover"
                            />
                          </TouchableOpacity>
                        )}

                        {fullAttachmentUrl && !isImageAttachment && (
                          <TouchableOpacity
                            activeOpacity={0.8}
                            style={[
                              styles.docAttachmentBox,
                              isMine ? styles.docAttachmentUser : styles.docAttachmentDoctor,
                            ]}
                            onPress={() => handleOpenAttachment(fullAttachmentUrl)}
                          >
                            <DocumentIconSvg
                              width={18}
                              height={18}
                              color={isMine ? theme.colors.white : theme.colors.navy}
                            />
                            <View style={styles.docAttachmentTextCol}>
                              <AppText
                                style={[
                                  styles.docAttachmentName,
                                  { color: isMine ? theme.colors.white : theme.colors.navy },
                                ]}
                                numberOfLines={1}
                              >
                                {getAttachmentFilename(fullAttachmentUrl, msg.attachmentName)}
                              </AppText>
                              <AppText
                                style={[
                                  styles.docAttachmentAction,
                                  {
                                    color: isMine
                                      ? theme.colors.userBubbleSubtext
                                      : theme.colors.gray,
                                  },
                                ]}
                              >
                                Tap to open
                              </AppText>
                            </View>
                          </TouchableOpacity>
                        )}

                        {!!msgText && (
                          <AppText style={isMine ? styles.userMessageText : styles.aiMessageText}>
                            {msgText}
                          </AppText>
                        )}

                        {!!formattedTime && (
                          <AppText style={isMine ? styles.userTimestamp : styles.timestamp}>
                            {formattedTime}
                          </AppText>
                        )}
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          )}
        </ScrollView>

        {isAccessBlocked && messages.length > 0 && (
          <View style={styles.expiredBanner}>
            <AppText style={styles.expiredBannerText}>
              {chatError?.message || 'Chat window has expired. You can no longer send messages.'}
            </AppText>
          </View>
        )}

        {Boolean(bookingId) && !isAccessBlocked && (
          <View style={styles.bottomInputWrapper}>
            {selectedAttachment && (
              <View style={styles.pendingAttachmentBar}>
                <View style={styles.pendingAttachmentInfo}>
                  <Image
                    source={{ uri: selectedAttachment.uri }}
                    style={styles.pendingAttachmentThumb}
                    resizeMode="cover"
                  />
                  <AppText style={styles.pendingAttachmentName} numberOfLines={1}>
                    {selectedAttachment.name || 'Selected image'}
                  </AppText>
                </View>
                <TouchableOpacity
                  style={styles.removeAttachmentBtn}
                  activeOpacity={0.75}
                  disabled={isBusySending}
                  onPress={() => setSelectedAttachment(null)}
                >
                  <CloseIconSvg width={14} height={14} color={theme.colors.navy} />
                </TouchableOpacity>
              </View>
            )}

            <View style={[styles.inputBarContainer, styles.inputBarContainerWithAttach]}>
              <TouchableOpacity
                style={styles.attachButton}
                activeOpacity={0.75}
                disabled={isBusySending}
                onPress={handlePickAttachment}
              >
                <PlusIconSvg width={18} height={18} color={theme.colors.navy} />
              </TouchableOpacity>

              <TextInput
                style={styles.textInput}
                placeholder="Type here..."
                placeholderTextColor={theme.colors.slateGray}
                value={inputText}
                onChangeText={setInputText}
                onSubmitEditing={handleSendMessage}
                returnKeyType="send"
                editable={!isBusySending}
              />

              <TouchableOpacity
                style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
                activeOpacity={0.85}
                disabled={!canSend}
                onPress={handleSendMessage}
              >
                {isBusySending ? (
                  <ActivityIndicator size="small" color={theme.colors.white} />
                ) : (
                  <SendIconSvg width={18} height={18} color={theme.colors.white} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>

      <Modal
        visible={Boolean(previewImageUrl)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewImageUrl(null)}
      >
        <View style={styles.imageModalBackdrop}>
          <TouchableOpacity
            style={styles.imageModalCloseBtn}
            activeOpacity={0.8}
            onPress={() => setPreviewImageUrl(null)}
          >
            <CloseIconSvg width={20} height={20} color={theme.colors.white} />
          </TouchableOpacity>
          {previewImageUrl && (
            <Image
              source={{ uri: previewImageUrl }}
              style={styles.imageModalFull}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </ScreenWrapper>
  );
};
