import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { theme } from '../../config/theme';
import { WellnessArticleItem } from '../../types/api/wellnessTypes';
import { getWellnessCoverImageUri } from '../../utils/formatters';

const NO_IMAGE_FOUND = require('../../assets/images/no-image-found.png');

export type ArticleItem = WellnessArticleItem;

interface ArticlesSectionProps {
  articles?: ArticleItem[];
  isLoading?: boolean;
  onArticlePress?: (article: ArticleItem) => void;
}

export const ArticlesSection: React.FC<ArticlesSectionProps> = ({
  articles,
  isLoading,
  onArticlePress,
}) => {
  const displayArticles: ArticleItem[] = articles || [];

  if (!isLoading && displayArticles.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Articles for you</Text>

      {isLoading && (!articles || articles.length === 0) ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={theme.colors.purple} />
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {displayArticles.map((item, index) => {
            const coverUri = getWellnessCoverImageUri(item.coverImage);
            return (
              <TouchableOpacity
                key={item.id || index}
                style={styles.card}
                activeOpacity={0.85}
                onPress={() => onArticlePress && onArticlePress(item)}
              >
                <View
                  style={[
                    styles.bannerContainer,
                    !coverUri && styles.noImageBannerContainer,
                  ]}
                >
                  <Image
                    source={coverUri ? { uri: coverUri } : NO_IMAGE_FOUND}
                    style={styles.bannerImage}
                    resizeMode="cover"
                  />
                </View>


                <View style={styles.cardContent}>
                  <Text style={styles.articleTitle} numberOfLines={2}>
                    {item.title}
                  </Text>

                  <View style={styles.tagPill}>
                    <Text style={styles.tagText}>{item.category}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};



const styles = StyleSheet.create({
  container: {
    marginTop: 0,
  },
  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.black,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 14,

  },
  card: {
    width: 200,
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  bannerContainer: {
    height: 125,
    width: '100%',

    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.dividerLight,
  },
  noImageBannerContainer: {
    backgroundColor: theme.colors.imagePlaceholderBg,
  },

  bannerImage: {
    width: '100%',
    height: '100%',
  },
  svgPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.creamPlaceholderBg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },


  cardContent: {
    padding: 12,
    justifyContent: 'space-between',
    minHeight: 85,
  },
  articleTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.black,
    lineHeight: 18,
    marginBottom: 8,
  },
  tagPill: {
    backgroundColor: theme.colors.purpleBg,
    alignSelf: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  tagText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 11,
    color: theme.colors.purple,
  },
});
