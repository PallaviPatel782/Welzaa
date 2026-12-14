import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText, AppFastImage } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import EditIconSvg from '../../../../assets/icons/Edit.svg';
import DeleteIconSvg from '../../../../assets/icons/Delete.svg';
import { getMoodGif } from '../../../../assets/moodtype';
import { formatJournalDateTime } from '../../../../utils/formatters';
import { useJournalDetailQuery } from '../../../../hooks/queries/useJournalQueries';
import { useDeleteJournalMutation } from '../../../../hooks/mutations/useJournalMutations';
import { showAppAlert } from '../../../../utils/error';
import { styles } from './styles';

export const JournalDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const paramEntry = route.params?.entry;
  const journalId = route.params?.id || paramEntry?.id;

  const { data: detailResponse, isLoading: isDetailLoading, refetch } = useJournalDetailQuery(journalId);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const deleteMutation = useDeleteJournalMutation();

  const entry = detailResponse?.data || paramEntry;

  const formatted = entry?.createdAt ? formatJournalDateTime(entry.createdAt) : { date: '', time: '' };
  const displayDate = entry?.date || formatted.date;
  const displayTime = entry?.time || formatted.time;

  const moodKey = (entry?.mood || 'happy').toLowerCase();
  const selectedMood = {
    id: moodKey,
    name: moodKey.charAt(0).toUpperCase() + moodKey.slice(1),
    gif: getMoodGif(moodKey),
  };
  const moodGif = entry?.gif || selectedMood?.gif || getMoodGif(moodKey);

  const tagsToDisplay =
    entry?.tags && entry.tags.length > 0
      ? entry.tags
      : entry?.tag
        ? [entry.tag]
        : [];

  const handleEdit = () => {
    if (!entry) return;
    navigation.navigate('EditJournalEntry', { id: entry.id, entry });
  };

  const handleDelete = () => {
    if (!entry?.id || deleteMutation.isPending) return;

    showAppAlert(
      'Delete Journal Entry',
      'Are you sure you want to delete this journal entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteMutation.mutate(entry.id, {
              onSuccess: () => {
                navigation.goBack();
              },
            });
          },
        },
      ],
    );
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader title="Journal Details" onBackPress={() => navigation.goBack()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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
        {isDetailLoading && !entry ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.purple} />
          </View>
        ) : entry ? (
          <>
            <View style={styles.detailCard}>
              <View style={styles.detailHeaderRow}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <AppText style={styles.detailTitle}>{entry.title}</AppText>
                  {(displayDate || displayTime) && (
                    <AppText style={styles.detailDate}>
                      {displayDate}
                      {displayDate && displayTime ? ' • ' : ''}
                      {displayTime}
                    </AppText>
                  )}
                </View>

                <View style={styles.actionIconsRow}>
                  <TouchableOpacity
                    style={styles.actionIconBtn}
                    activeOpacity={0.7}
                    onPress={handleEdit}
                  >
                    <EditIconSvg width={18} height={18} color={theme.colors.dark} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionIconBtn}
                    activeOpacity={0.7}
                    onPress={handleDelete}
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending ? (
                      <ActivityIndicator size="small" color={theme.colors.red} />
                    ) : (
                      <DeleteIconSvg width={18} height={18} color={theme.colors.red} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <AppText style={styles.detailBodyText}>{entry.content}</AppText>
            </View>

            <AppText style={styles.sectionLabel}>Mood</AppText>
            <View style={styles.moodDisplayRow}>
              <AppFastImage source={moodGif} style={styles.selectedGifImage} />
              <AppText style={styles.selectedMoodName}>{selectedMood.name}</AppText>
            </View>

            {tagsToDisplay.length > 0 && (
              <>
                <AppText style={styles.sectionLabel}>Tags</AppText>
                <View style={styles.tagsRow}>
                  {tagsToDisplay.map((tag: string, idx: number) => (
                    <View key={`${tag}-${idx}`} style={styles.tagPillGreen}>
                      <AppText style={styles.tagTextGreen}>{tag}</AppText>
                    </View>
                  ))}
                </View>
              </>
            )}
          </>
        ) : (
          <View style={styles.loadingContainer}>
            <AppText style={styles.detailDate}>Journal entry not found.</AppText>
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};


