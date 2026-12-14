import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
  Modal,
  RefreshControl,
  TouchableWithoutFeedback,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenWrapper } from '../../../components/layout';
import { AppText, AppGradientBackground, AppHeader } from '../../../components/common';
import { theme } from '../../../config/theme';
import { styles } from './styles';
import {
  useAiChatSessionsQuery,
  useCreateAiChatSessionMutation,
  useSendAiChatMessageMutation,
  useDeleteAiChatSessionMutation,
} from '../../../hooks';
import { AiChatMessageUi, AiChatSession } from '../../../types/api/aiChatTypes';
import { formatChatTime } from '../../../services/aiChatService';
import { useNetworkStore } from '../../../store/useNetworkStore';
import { showApiToast, showAppAlert } from '../../../utils/error';

import WelyAvatarSvg from '../../../assets/icons/welyAvatar.svg';
import UserIconSvg from '../../../assets/icons/userIcon.svg';
import LightningIconSvg from '../../../assets/icons/lightningIcon.svg';
import HeartIconSvg from '../../../assets/icons/heartIcon.svg';
import SendIconSvg from '../../../assets/icons/sendIcon.svg';
import ChatBubbleIconSvg from '../../../assets/icons/chatBubbleIcon.svg';
import PlusIconSvg from '../../../assets/icons/plusIcon.svg';
import DeleteIconSvg from '../../../assets/icons/Delete.svg';
import CloseIconSvg from '../../../assets/icons/closeIcon.svg';
import ClockIconSvg from '../../../assets/icons/clockIcon.svg';

interface AIScreenProps {
  onBack?: () => void;
}

const buildSessionTitle = (rawText: string): string => {
  const cleaned = rawText.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'New Conversation';
  return cleaned.length > 48 ? `${cleaned.slice(0, 48)}...` : cleaned;
};

const formatExpiresIn = (expiresAt?: string): string => {
  if (!expiresAt) return '24h TTL';
  const date = new Date(expiresAt);
  const diffMs = date.getTime() - Date.now();
  if (Number.isNaN(diffMs)) return '24h TTL';
  if (diffMs <= 0) return 'Expired';

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const remainingStr =
    hours >= 1
      ? minutes > 0
        ? `${hours}h ${minutes}m left`
        : `${hours}h left`
      : `${Math.max(1, minutes)}m left`;

  const dateStr = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return `${remainingStr} (${dateStr}, ${timeStr})`;
};

export const AIScreen: React.FC<AIScreenProps> = ({ onBack }) => {
  const insets = useSafeAreaInsets();
  const isOnline = useNetworkStore((s) => s.isOnline);
  const checkConnection = useNetworkStore((s) => s.checkConnection);

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeExpiresAt, setActiveExpiresAt] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<AiChatMessageUi[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSessionsModalVisible, setIsSessionsModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);
  const scrollViewRef = useRef<any>(null);

  const sessionsQuery = useAiChatSessionsQuery(true);
  const createSessionMutation = useCreateAiChatSessionMutation();
  const sendMessageMutation = useSendAiChatMessageMutation();
  const deleteSessionMutation = useDeleteAiChatSessionMutation();
  const { refetch: refetchSessions } = sessionsQuery;

  const sessions = useMemo(
    () => sessionsQuery.data?.data?.sessions || [],
    [sessionsQuery.data?.data?.sessions],
  );
  const quota = sessionsQuery.data?.data?.quota || {
    limit: 3,
    used: sessions.length,
    remaining: Math.max(0, 3 - sessions.length),
  };

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || null,
    [sessions, activeSessionId],
  );

  useFocusEffect(
    useCallback(() => {
      if (!isOnline) return;
      refetchSessions();
    }, [isOnline, refetchSessions]),
  );

  useEffect(() => {
    if (!activeSessionId || isSending) return;
    const matched = sessions.find((s) => s.id === activeSessionId);
    if (matched && matched.messages.length > 0 && messages.length === 0) {
      setMessages(matched.messages);
    }
  }, [activeSessionId, sessions, isSending, messages.length]);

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

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await checkConnection();
      await refetchSessions();
    } finally {
      setIsRefreshing(false);
    }
  }, [checkConnection, refetchSessions]);

  const handleSelectSession = (session: AiChatSession) => {
    setActiveSessionId(session.id);
    setActiveExpiresAt(session.expiresAt);
    setMessages(session.messages || []);
    setIsSessionsModalVisible(false);
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleStartNewChat = () => {
    setIsSessionsModalVisible(false);
    setActiveSessionId(null);
    setActiveExpiresAt(undefined);
    setMessages([]);
    setInputText('');
  };

  const handleDeleteSession = (session: AiChatSession) => {
    showAppAlert(
      'Delete Conversation',
      `Delete "${session.title}"? This will free up a conversation slot.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSessionMutation.mutateAsync(session.id);
              if (activeSessionId === session.id) {
                setActiveSessionId(null);
                setActiveExpiresAt(undefined);
                setMessages([]);
              }
            } catch {
            }
          },
        },
      ],
    );
  };

  const sendToAira = async (textToSend: string, clearInput = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    if (!isOnline) {
      showApiToast('error', 'You are offline. Connect to internet to chat with Aira.');
      return;
    }

    if (!activeSessionId && quota.remaining <= 0 && !sessionsQuery.isLoading) {
      showAppAlert(
        'Conversation Limit Reached',
        `You have ${quota.used} of ${quota.limit} active 24-hour chats. Open an existing chat or delete one to free up a slot.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Manage Chats',
            onPress: () => setIsSessionsModalVisible(true),
          },
        ],
      );
      return;
    }

    if (clearInput) {
      setInputText('');
    }

    const optimisticUserMsg: AiChatMessageUi = {
      id: `user_${Date.now()}`,
      text: trimmed,
      sender: 'user',
      timestamp: formatChatTime(),
    };

    const previousMessages = messages;
    let createdSessionMessages: AiChatMessageUi[] = [];
    setMessages((prev) => [...prev, optimisticUserMsg]);
    setIsSending(true);
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 80);

    try {
      let targetSessionId = activeSessionId;

      if (!targetSessionId) {
        const createdRes = await createSessionMutation.mutateAsync({
          title: buildSessionTitle(trimmed),
        });
        const createdSession = createdRes.data?.session;
        targetSessionId = createdSession?.id || null;
        if (!targetSessionId) {
          throw new Error('Could not create AI chat session.');
        }
        setActiveSessionId(targetSessionId);
        setActiveExpiresAt(createdSession?.expiresAt);

        if (createdSession?.messages && createdSession.messages.length > 0) {
          createdSessionMessages = createdSession.messages;
          setMessages([...createdSessionMessages, optimisticUserMsg]);
        }
      }

      const msgRes = await sendMessageMutation.mutateAsync({
        sessionId: targetSessionId,
        payload: { message: trimmed },
      });

      const returnedSession = msgRes.data?.session;
      if (returnedSession?.expiresAt) {
        setActiveExpiresAt(returnedSession.expiresAt);
      }
      if (returnedSession?.messages && returnedSession.messages.length > 0) {
        setMessages(returnedSession.messages);
      } else {
        const replyText =
          msgRes.data?.reply ||
          msgRes.data?.assistantMessage?.text ||
          'I hear you. Tell me more whenever you are ready.';
        const aiMsg: AiChatMessageUi = msgRes.data?.assistantMessage || {
          id: `ai_${Date.now()}`,
          text: replyText,
          sender: 'ai',
          timestamp: formatChatTime(),
        };
        setMessages((prev) => [...prev, aiMsg]);
      }

      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch {
      setMessages(
        createdSessionMessages.length > 0
          ? createdSessionMessages
          : previousMessages,
      );
      setInputText(trimmed);
    } finally {
      setIsSending(false);
    }
  };

  const handlePromptSelect = (promptText: string) => {
    sendToAira(promptText, false);
  };

  const handleSendMessage = () => {
    sendToAira(inputText, true);
  };

  const renderHeaderRight = () => (
    <View style={styles.headerActionsRow}>
      <TouchableOpacity
        style={styles.headerSessionsBtn}
        activeOpacity={0.8}
        onPress={() => setIsSessionsModalVisible(true)}
      >
        <ChatBubbleIconSvg width={14} height={14} color={theme.colors.purple} />
        <AppText style={styles.headerSessionsText}>
          Chats ({quota.used}/{quota.limit})
        </AppText>
      </TouchableOpacity>

      {(activeSessionId || messages.length > 0) && (
        <TouchableOpacity
          style={styles.headerNewBtn}
          activeOpacity={0.85}
          onPress={handleStartNewChat}
        >
          <PlusIconSvg width={16} height={16} color={theme.colors.white} />
        </TouchableOpacity>
      )}
    </View>
  );

  const isQuotaExhausted = quota.remaining <= 0 && !activeSessionId;

  return (
    <ScreenWrapper
      backgroundColor="transparent"
      edges={['top', 'left', 'right']}
      renderBackground={() => <AppGradientBackground />}
    >
      <AppHeader
        onBackPress={onBack}
        titleElement={
          <View style={styles.headerTitleRow}>
            <WelyAvatarSvg width={36} height={36} />
            <AppText style={styles.headerTitle}>Ask Aira</AppText>
          </View>
        }
        rightElement={renderHeaderRight()}
      />

      {(activeSession?.expiresAt || activeExpiresAt) && (
        <TouchableOpacity
          style={styles.activeExpiryBar}
          activeOpacity={0.8}
          onPress={() => setIsSessionsModalVisible(true)}
        >
          <ClockIconSvg width={12} height={12} color={theme.colors.purpleDeepText} />
          <AppText style={styles.expiryPillText} numberOfLines={1}>
            {`Expires: ${formatExpiresIn(activeSession?.expiresAt || activeExpiresAt)}`}
          </AppText>
        </TouchableOpacity>
      )}

      {isQuotaExhausted && !sessionsQuery.isLoading && (
        <TouchableOpacity
          style={styles.quotaWarningBanner}
          activeOpacity={0.85}
          onPress={() => setIsSessionsModalVisible(true)}
        >
          <AppText style={styles.quotaWarningText}>
            Active chat limit reached ({quota.used}/{quota.limit}). Tap to continue or delete an existing chat.
          </AppText>
        </TouchableOpacity>
      )}

      <KeyboardAvoidingView
        style={[
          styles.keyboardView,
          Platform.OS === 'android' &&
            androidKeyboardHeight > 0 && {
              paddingBottom: androidKeyboardHeight + Math.max(insets.bottom, 12),
            },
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
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({ animated: true })
          }
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[theme.colors.purple]}
              tintColor={theme.colors.purple}
            />
          }
        >
          <View style={styles.heroContainer}>
            <AppText variant="hero" align="center" style={styles.heroTitle}>
              Hello, Ask Me{'\n'}Anything...
            </AppText>
            <AppText
              variant="caption"
              align="center"
              color={theme.colors.gray}
              style={styles.heroSubtitle}
            >
              {activeSession
                ? activeSession.title
                : `Chats auto-expire 24h after last reply • ${quota.remaining}/${quota.limit} slots left`}
            </AppText>
            {!activeSession && !activeExpiresAt && sessions.length > 0 && sessions[0]?.expiresAt && (
              <TouchableOpacity
                style={styles.expiryPill}
                activeOpacity={0.8}
                onPress={() => setIsSessionsModalVisible(true)}
              >
                <ClockIconSvg width={12} height={12} color={theme.colors.purpleDeepText} />
                <AppText style={styles.expiryPillText}>
                  {`${sessions.length} active chat • Expires: ${formatExpiresIn(sessions[0].expiresAt)}`}
                </AppText>
              </TouchableOpacity>
            )}
          </View>

          {messages.length === 0 && (
            <View>
              <View style={styles.categorySection}>
                <View
                  style={[
                    styles.categoryBadgeCircle,
                    { backgroundColor: theme.colors.purpleBg },
                  ]}
                >
                  <UserIconSvg width={20} height={20} color={theme.colors.purple} />
                </View>

                <TouchableOpacity
                  style={styles.promptChip}
                  activeOpacity={0.8}
                  disabled={isSending}
                  onPress={() => handlePromptSelect('Explain what anxiety feels like')}
                >
                  <View
                    style={[
                      styles.indicatorDot,
                      { backgroundColor: theme.colors.indicatorPurple },
                    ]}
                  />
                  <AppText style={styles.promptText}>
                    Explain what anxiety feels like
                  </AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.promptChip}
                  activeOpacity={0.8}
                  disabled={isSending}
                  onPress={() =>
                    handlePromptSelect('How can I build better self-confidence ?')
                  }
                >
                  <View
                    style={[
                      styles.indicatorDot,
                      { backgroundColor: theme.colors.indicatorPurple },
                    ]}
                  />
                  <AppText style={styles.promptText}>
                    How can I build better self-confidence ?
                  </AppText>
                </TouchableOpacity>
              </View>

              <View style={styles.categorySection}>
                <View
                  style={[
                    styles.categoryBadgeCircle,
                    { backgroundColor: theme.colors.yellowBg },
                  ]}
                >
                  <LightningIconSvg
                    width={20}
                    height={20}
                    color={theme.colors.yellowIcon}
                  />
                </View>

                <TouchableOpacity
                  style={styles.promptChip}
                  activeOpacity={0.8}
                  disabled={isSending}
                  onPress={() => handlePromptSelect("I'm feeling overwhelmed lately")}
                >
                  <View
                    style={[
                      styles.indicatorDot,
                      { backgroundColor: theme.colors.indicatorTeal },
                    ]}
                  />
                  <AppText style={styles.promptText}>
                    I'm feeling overwhelmed lately
                  </AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.promptChip}
                  activeOpacity={0.8}
                  disabled={isSending}
                  onPress={() =>
                    handlePromptSelect('What are some quick stress relief technique?')
                  }
                >
                  <View
                    style={[
                      styles.indicatorDot,
                      { backgroundColor: theme.colors.indicatorTeal },
                    ]}
                  />
                  <AppText style={styles.promptText}>
                    What are some quick stress relief technique?
                  </AppText>
                </TouchableOpacity>
              </View>

              <View style={styles.categorySection}>
                <View
                  style={[
                    styles.categoryBadgeCircle,
                    { backgroundColor: theme.colors.lightPink },
                  ]}
                >
                  <HeartIconSvg
                    width={20}
                    height={20}
                    color={theme.colors.badgePink}
                  />
                </View>

                <TouchableOpacity
                  style={styles.promptChip}
                  activeOpacity={0.8}
                  disabled={isSending}
                  onPress={() => handlePromptSelect('I want to improve my sleep')}
                >
                  <View
                    style={[
                      styles.indicatorDot,
                      { backgroundColor: theme.colors.indicatorTeal },
                    ]}
                  />
                  <AppText style={styles.promptText}>
                    I want to improve my sleep
                  </AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.promptChip}
                  activeOpacity={0.8}
                  disabled={isSending}
                  onPress={() => handlePromptSelect('How do I stop overthinking ?')}
                >
                  <View
                    style={[
                      styles.indicatorDot,
                      { backgroundColor: theme.colors.indicatorTeal },
                    ]}
                  />
                  <AppText style={styles.promptText}>
                    How do I stop overthinking ?
                  </AppText>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {messages.length > 0 && (
            <View style={styles.chatList}>
              {messages.map((msg, index) => (
                <View
                  key={`${msg.id}_${index}`}
                  style={
                    msg.sender === 'ai'
                      ? styles.aiMessageRow
                      : styles.userMessageRow
                  }
                >
                  <View
                    style={
                      msg.sender === 'ai' ? styles.aiBubble : styles.userBubble
                    }
                  >
                    <AppText
                      style={
                        msg.sender === 'ai'
                          ? styles.aiMessageText
                          : styles.userMessageText
                      }
                    >
                      {msg.text}
                    </AppText>
                    <AppText
                      style={
                        msg.sender === 'ai'
                          ? styles.timestamp
                          : styles.userTimestamp
                      }
                    >
                      {msg.timestamp}
                    </AppText>
                  </View>
                </View>
              ))}

              {isSending && (
                <View style={styles.aiMessageRow}>
                  <View style={styles.aiBubble}>
                    <View style={styles.typingRow}>
                      <ActivityIndicator size="small" color={theme.colors.purple} />
                      <AppText style={styles.typingText}>Aira is thinking...</AppText>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        <View style={styles.bottomInputWrapper}>
          <View style={styles.inputBarContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Type here..."
              placeholderTextColor={theme.colors.slateGray}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSendMessage}
              returnKeyType="send"
              editable={!isSending}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!inputText.trim() || isSending) && styles.sendButtonDisabled,
              ]}
              activeOpacity={0.85}
              disabled={!inputText.trim() || isSending}
              onPress={handleSendMessage}
            >
              {isSending ? (
                <ActivityIndicator size="small" color={theme.colors.white} />
              ) : (
                <SendIconSvg width={18} height={18} color={theme.colors.white} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={isSessionsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsSessionsModalVisible(false)}
      >
        <TouchableWithoutFeedback
          onPress={() => setIsSessionsModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.modalSheet,
                  { paddingBottom: Math.max(insets.bottom + 16, 28) },
                ]}
              >
                <View style={styles.modalHeaderRow}>
                  <AppText style={styles.modalTitle}>Active Chats (24h)</AppText>
                  <TouchableOpacity
                    onPress={() => setIsSessionsModalVisible(false)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <CloseIconSvg width={20} height={20} color={theme.colors.gray} />
                  </TouchableOpacity>
                </View>

                <AppText style={styles.modalSubtitle}>
                  Each chat stays active for 24 hours and extends on reply. Quota: {quota.used} of {quota.limit} used ({quota.remaining} left). Delete a chat to free up a slot.
                </AppText>

                {sessionsQuery.isLoading ? (
                  <View style={styles.modalEmptyBox}>
                    <ActivityIndicator size="small" color={theme.colors.purple} />
                  </View>
                ) : sessions.length === 0 ? (
                  <View style={styles.modalEmptyBox}>
                    <AppText style={styles.modalEmptyText}>
                      No active 24-hour conversations yet. Send a message or pick a topic to start chatting with Aira.
                    </AppText>
                  </View>
                ) : (
                  <ScrollView
                    style={styles.modalScroll}
                    showsVerticalScrollIndicator={false}
                  >
                    {sessions.map((session) => {
                      const isActive = session.id === activeSessionId;
                      return (
                        <TouchableOpacity
                          key={session.id}
                          style={[
                            styles.modalSessionCard,
                            isActive && styles.modalSessionCardActive,
                          ]}
                          activeOpacity={0.8}
                          onPress={() => handleSelectSession(session)}
                        >
                          <View style={styles.recentSessionInfo}>
                            <AppText
                              style={styles.recentSessionTitle}
                              numberOfLines={1}
                            >
                              {session.title}
                            </AppText>
                            <AppText
                              style={styles.recentSessionMeta}
                              numberOfLines={1}
                            >
                              {session.lastMessage ||
                                `${session.messageCount ?? session.messages.length} messages`}
                            </AppText>
                            <View style={styles.modalExpiryRow}>
                              <ClockIconSvg
                                width={11}
                                height={11}
                                color={theme.colors.purpleRichText}
                              />
                              <AppText style={styles.modalExpiryText} numberOfLines={1}>
                                {`Expires: ${formatExpiresIn(session.expiresAt)} • ${
                                  session.messageCount ?? session.messages.length
                                } msgs`}
                              </AppText>
                            </View>
                          </View>

                          <TouchableOpacity
                            style={styles.sessionDeleteBtn}
                            activeOpacity={0.8}
                            disabled={deleteSessionMutation.isPending}
                            onPress={() => handleDeleteSession(session)}
                          >
                            <DeleteIconSvg
                              width={16}
                              height={16}
                              color={theme.colors.errorBright}
                            />
                          </TouchableOpacity>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}

                <TouchableOpacity
                  style={[
                    styles.modalNewChatBtn,
                    quota.remaining <= 0 && styles.modalNewChatBtnDisabled,
                  ]}
                  activeOpacity={0.85}
                  disabled={quota.remaining <= 0}
                  onPress={handleStartNewChat}
                >
                  <PlusIconSvg width={16} height={16} color={theme.colors.white} />
                  <AppText style={styles.modalNewChatText}>
                    {quota.remaining <= 0
                      ? 'Delete a Chat to Start New'
                      : 'Start New Conversation'}
                  </AppText>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </ScreenWrapper>
  );
};
