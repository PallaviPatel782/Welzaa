import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import {
  JournalHeaderBanner,
  JournalCard,
  JournalEntry,
} from '../../../../components/profile';
import { WellnessArticleItem } from '../../../../types/api/wellnessTypes';
import PlusIconSvg from '../../../../assets/icons/plusIcon.svg';
import SearchIconSvg from '../../../../assets/icons/searchIcon.svg';
import Note from '../../../../assets/icons/note.svg';
import { useJournalListQuery } from '../../../../hooks/queries/useJournalQueries';
import {
  useWellnessArticlesQuery,
  useWellnessCategoriesQuery,
} from '../../../../hooks/queries/useWellnessQueries';
import { getWellnessCoverImageUri } from '../../../../utils/formatters';
import { styles } from './styles';

const NO_IMAGE_FOUND = require('../../../../assets/images/no-image-found.png');

const formatArticleDate = (dateString?: string) => {
  if (!dateString) return '';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = d.getDate();
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${day} ${month} ${year} • ${hours}:${minutes} ${ampm}`;
  } catch {
    return dateString;
  }
};

export const JournalEntriesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const initialTab = route.params?.initialTab || 'myJournal';
  const [activeTab, setActiveTab] = useState<'myJournal' | 'articles'>(initialTab);

  const {
    data: journalResponse,
    isLoading: isJournalsLoading,
    isRefetching: isJournalRefetching,
    refetch: refetchJournals,
  } = useJournalListQuery();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categoriesQuery = useWellnessCategoriesQuery();
  const apiCategories = categoriesQuery.data?.data || [];
  const categories =
    apiCategories.length > 0
      ? Array.from(new Set(['All', ...apiCategories]))
      : ['All'];

  const {
    data: articlesResponse,
    isLoading: isArticlesLoading,
    isRefetching: isArticlesRefetching,
    refetch: refetchArticles,
  } = useWellnessArticlesQuery({
    category: selectedCategory !== 'All' ? selectedCategory : undefined,
    search: searchQuery ? searchQuery : undefined,
  });

  const apiArticles = articlesResponse?.data;
  const articlesList: WellnessArticleItem[] = apiArticles || [];


  const filteredArticles = articlesList.filter((article) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      article.category?.toLowerCase() === selectedCategory?.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      article.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.subtitle?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const entries: JournalEntry[] = (journalResponse?.data || []).map((item) => ({

    id: item.id,
    title: item.title,
    content: item.content || item.preview || '',
    preview: item.preview,
    mood: item.mood,
    tags: item.tags,
    tag: item.tags && item.tags.length > 0 ? item.tags[0] : '',
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }));

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader title="Journal Entries" onBackPress={() => navigation.goBack()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={activeTab === 'myJournal' ? isJournalRefetching : isArticlesRefetching}
            onRefresh={() => {
              if (activeTab === 'myJournal') {
                refetchJournals();
              } else {
                refetchArticles();
              }
            }}
            tintColor={theme.colors.purple}
            colors={[theme.colors.purple]}
          />
        }
      >

        <JournalHeaderBanner />

        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'myJournal' && styles.tabBtnActive]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('myJournal')}
          >
            <AppText style={[styles.tabText, activeTab === 'myJournal' && styles.tabTextActive]}>
              My Journal
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'articles' && styles.tabBtnActive]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('articles')}
          >
            <AppText style={[styles.tabText, activeTab === 'articles' && styles.tabTextActive]}>
              Wellness Articles
            </AppText>
          </TouchableOpacity>
        </View>

        {activeTab === 'myJournal' ? (
          isJournalsLoading && entries.length === 0 ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.purple} />
            </View>
          ) : entries.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Note width={40} height={40} color={theme.colors.gray} />
              <AppText style={styles.emptyTitle}>No journal entries yet</AppText>
              <AppText style={styles.emptySubtitle}>
                A safe space for your thoughts, feelings, and personal growth. Tap + below to add your first entry!
              </AppText>
            </View>
          ) : (
            entries.map((entry) => (
              <JournalCard
                key={entry.id}
                entry={entry}
                onPress={() => navigation.navigate('JournalDetail', { id: entry.id, entry })}
              />
            ))
          )
        ) : (
          <View>
            <View style={styles.searchBarContainer}>
              <SearchIconSvg width={18} height={18} color={theme.colors.gray} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search articles.."
                placeholderTextColor={theme.colors.gray}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesScroll}
            >
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chipBtn, isActive && styles.chipBtnActive]}
                    activeOpacity={0.8}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <AppText style={[styles.chipText, isActive && styles.chipTextActive]}>
                      {cat}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {isArticlesLoading && (!apiArticles || apiArticles.length === 0) ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.purple} />
              </View>
            ) : filteredArticles.length === 0 ? (
              <View style={styles.emptyContainer}>
                <SearchIconSvg width={40} height={40} color={theme.colors.gray} />
                <AppText style={styles.emptyTitle}>No articles found</AppText>
                <AppText style={styles.emptySubtitle}>
                  Try adjusting your search or category filter.
                </AppText>
              </View>
            ) : (
              <View style={styles.articlesList}>
                {filteredArticles.map((article: any, idx: number) => {
                  const coverUri = getWellnessCoverImageUri(article.coverImage);
                  return (
                    <TouchableOpacity
                      key={article.id || idx}
                      style={styles.articleCard}
                      activeOpacity={0.85}
                      onPress={() =>
                        navigation.navigate('WellnessArticleDetail', {
                          id: article.id,
                          article,
                        })
                      }
                    >
                      <Image
                        source={coverUri ? { uri: coverUri } : NO_IMAGE_FOUND}
                        style={[
                          styles.articleImage,
                          !coverUri && styles.noArticleImage,
                        ]}
                        resizeMode="cover"
                      />
                      <View style={styles.articleTextContainer}>


                        <AppText style={styles.articleTitle} numberOfLines={2}>
                          {article.title}
                        </AppText>
                        {article.subtitle ? (
                          <AppText style={styles.articleSubtitle} numberOfLines={1}>
                            {article.subtitle}
                          </AppText>
                        ) : null}
                        <AppText style={styles.articleDate}>
                          {formatArticleDate(article.publishedAt || article.date)}
                        </AppText>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

            )}
          </View>
        )}

      </ScrollView>

      {activeTab === 'myJournal' && (
        <TouchableOpacity
          style={styles.fabButton}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('NewJournalEntry')}
        >
          <PlusIconSvg width={24} height={24} color={theme.colors.white} />
        </TouchableOpacity>
      )}
    </ScreenWrapper>
  );
};

