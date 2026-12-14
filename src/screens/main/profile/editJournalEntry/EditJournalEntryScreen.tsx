import React, { useState, useEffect, useRef } from 'react';
import { View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenWrapper, FormContainer } from '../../../../components/layout';
import { AppHeader, AppText, AppButton } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { MoodSelector, TagSelector } from '../../../../components/profile';
import { useJournalDetailQuery, useJournalTagsQuery } from '../../../../hooks/queries/useJournalQueries';
import { useUpdateJournalMutation, useDeleteJournalMutation } from '../../../../hooks/mutations/useJournalMutations';
import { useUIStore } from '../../../../store/useUIStore';
import { showAppAlert } from '../../../../utils/error';
import DeleteIconSvg from '../../../../assets/icons/Delete.svg';
import { styles } from './styles';

export const EditJournalEntryScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const hasInitializedRef = useRef(false);

  const paramEntry = route.params?.entry;
  const journalId = route.params?.id || paramEntry?.id;

  const { data: detailResponse } = useJournalDetailQuery(journalId);
  const entry = detailResponse?.data || paramEntry;

  const { data: tagsResponse } = useJournalTagsQuery();
  const suggestedTags = tagsResponse?.data || [];

  const updateJournalMutation = useUpdateJournalMutation();
  const deleteJournalMutation = useDeleteJournalMutation();

  const [title, setTitle] = useState(entry?.title || '');
  const [content, setContent] = useState(entry?.content || '');
  const [moodId, setMoodId] = useState(entry?.mood || 'happy');
  const [tags, setTags] = useState<string[]>(
    entry?.tags && entry.tags.length > 0
      ? entry.tags
      : entry?.tag
        ? [entry.tag]
        : []
  );

  useEffect(() => {
    if (entry && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      if (entry.title) setTitle(entry.title);
      if (entry.content) setContent(entry.content);
      if (entry.mood) setMoodId(entry.mood);
      if (entry.tags && entry.tags.length > 0) {
        setTags(entry.tags);
      } else if (entry.tag) {
        setTags([entry.tag]);
      }
    }
  }, [entry]);

  const handleAddTag = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleUpdate = () => {
    if (updateJournalMutation.isPending) return;

    const effectiveId = journalId || entry?.id;
    if (!effectiveId) {
      useUIStore.getState().showToast({
        type: 'error',
        message: 'Unable to identify journal entry to update',
      });
      return;
    }

    if (!title.trim()) {
      useUIStore.getState().showToast({
        type: 'error',
        message: 'Please enter a title for your journal entry',
      });
      return;
    }

    if (!content.trim()) {
      useUIStore.getState().showToast({
        type: 'error',
        message: 'Please enter content for your journal entry',
      });
      return;
    }

    updateJournalMutation.mutate(
      {
        id: effectiveId,
        payload: {
          title: title.trim(),
          content: content.trim(),
          mood: moodId,
          tags,
        },
      },
      {
        onSuccess: () => {
          navigation.goBack();
        },
      }
    );
  };

  const handleDelete = () => {
    const effectiveId = journalId || entry?.id;
    if (!effectiveId || deleteJournalMutation.isPending) return;

    showAppAlert(
      'Delete Journal Entry',
      'Are you sure you want to delete this journal entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteJournalMutation.mutate(effectiveId, {
              onSuccess: () => {
                navigation.navigate('JournalEntries');
              },
            });
          },
        },
      ],
    );
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right']}
    >
      <AppHeader
        title="Edit Entries"
        onBackPress={() => navigation.goBack()}
        rightElement={
          <TouchableOpacity
            style={styles.deleteHeaderButton}
            activeOpacity={0.7}
            onPress={handleDelete}
            disabled={deleteJournalMutation.isPending}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            {deleteJournalMutation.isPending ? (
              <ActivityIndicator size="small" color={theme.colors.red} />
            ) : (
              <DeleteIconSvg width={20} height={20} color={theme.colors.red} />
            )}
          </TouchableOpacity>
        }
      />

      <View style={styles.mainContainer}>
        <FormContainer
          style={styles.mainContainer}
          contentContainerStyle={styles.scrollContent}
          scrollToEndOnKeyboard={true}
          footer={
            <View style={[styles.bottomButtonContainer, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
              <View style={styles.btnRow}>
                <AppButton
                  title="CANCEL"
                  onPress={handleCancel}
                  variant="secondary"
                  size="large"
                  style={{ flex: 1 }}
                />

                <AppButton
                  title="UPDATE"
                  onPress={handleUpdate}
                  isLoading={updateJournalMutation.isPending}
                  loadingText="Updating..."
                  variant="primary"
                  size="large"
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          }
        >
          <TextInput
            style={styles.inputTitle}
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={theme.colors.gray}
          />

          <View style={styles.textAreaContainer}>
            <TextInput
              style={styles.textArea}
              value={content}
              onChangeText={setContent}
              placeholder="Content"
              placeholderTextColor={theme.colors.gray}
              multiline
              maxLength={300}
            />
            <AppText style={styles.charCount}>{content.length}/300</AppText>
          </View>

          <MoodSelector
            label="Change Mood"
            selectedMoodId={moodId}
            onSelectMood={setMoodId}
          />

          <TagSelector
            tags={tags}
            suggestedTags={suggestedTags}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
          />
        </FormContainer>
      </View>
    </ScreenWrapper>
  );
};
