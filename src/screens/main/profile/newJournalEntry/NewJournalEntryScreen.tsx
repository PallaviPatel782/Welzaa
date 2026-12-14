import React, { useState } from 'react';
import { View, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper, FormContainer } from '../../../../components/layout';
import { AppHeader, AppText, AppGradientBackground, AppButton } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { MoodSelector, TagSelector } from '../../../../components/profile';
import Note from '../../../../assets/icons/note.svg';
import { useJournalTagsQuery } from '../../../../hooks/queries/useJournalQueries';
import { useCreateJournalMutation } from '../../../../hooks/mutations/useJournalMutations';
import { useUIStore } from '../../../../store/useUIStore';
import { styles } from './styles';

export const NewJournalEntryScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [moodId, setMoodId] = useState('happy');
  const [tags, setTags] = useState<string[]>([]);

  const { data: tagsResponse } = useJournalTagsQuery();
  const suggestedTags = tagsResponse?.data || [];

  const createJournalMutation = useCreateJournalMutation();

  const handleAddTag = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSaveEntry = () => {
    if (createJournalMutation.isPending) return;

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
        message: 'Please write some thoughts in your journal',
      });
      return;
    }

    createJournalMutation.mutate(
      {
        title: title.trim(),
        content: content.trim(),
        mood: moodId,
        tags,
      },
      {
        onSuccess: () => {
          navigation.goBack();
        },
      }
    );
  };


  return (
    <ScreenWrapper
      backgroundColor="transparent"
      edges={['top', 'left', 'right', 'bottom']}
      renderBackground={() => <AppGradientBackground />}
    >
      <AppHeader title="New Journal Entry" onBackPress={() => navigation.goBack()} />

      <View style={styles.mainContainer}>
        <FormContainer
          style={styles.mainContainer}
          contentContainerStyle={styles.scrollContent}
          scrollToEndOnKeyboard={true}
          footer={
            <View style={styles.bottomButtonContainer}>
              <AppButton
                title="SAVE ENTRY"
                onPress={handleSaveEntry}
                isLoading={createJournalMutation.isPending}
                loadingText="Saving entry..."
                size="large"
              />
            </View>
          }
        >
          <View style={styles.sectionHeaderRow}>
            <Note width={20} height={20} color={theme.colors.dark} />
            <View>
              <AppText style={styles.sectionTitle}>Additional Journal</AppText>
              <AppText style={styles.sectionSubtitle}>
                You can add a brief journal.
              </AppText>
            </View>
          </View>

          <TextInput
            style={styles.inputTitle}
            value={title}
            onChangeText={setTitle}
            placeholder="Write Title"
            placeholderTextColor={theme.colors.gray}
          />

          <View style={styles.textAreaContainer}>
            <TextInput
              style={styles.textArea}
              value={content}
              onChangeText={setContent}
              placeholder="e.g How are you feeling today?"
              placeholderTextColor={theme.colors.gray}
              multiline
              maxLength={300}
            />
            <AppText style={styles.charCount}>{content.length}/300</AppText>
          </View>

          <MoodSelector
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

