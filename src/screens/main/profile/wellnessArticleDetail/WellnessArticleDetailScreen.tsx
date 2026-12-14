import React, { useState } from 'react';
import { View, ScrollView, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import { useWellnessArticleDetailQuery } from '../../../../hooks/queries/useWellnessQueries';
import { getWellnessCoverImageUri } from '../../../../utils/formatters';
import { styles } from './styles';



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

export const WellnessArticleDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const articleId = route.params?.id || route.params?.article?.id;
  const { data: detailResponse, isLoading, refetch } = useWellnessArticleDetailQuery(articleId);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const passedArticle = route.params?.article;
  const apiArticle = detailResponse?.data;
  const article = {
    ...(passedArticle || {}),
    ...(apiArticle || {}),
  };

  const finalArticle = article;


  const readTimeDisplay =
    finalArticle.readTimeMins !== undefined
      ? `${finalArticle.readTimeMins} min read`
      : finalArticle.readTime || '1 min read';

  const coverUri = getWellnessCoverImageUri(finalArticle.coverImage);
  const [aspectRatio, setAspectRatio] = React.useState<number>(740 / 592);

  React.useEffect(() => {
    if (coverUri) {
      Image.getSize(
        coverUri,
        (width, height) => {
          if (width > 0 && height > 0) {
            setAspectRatio(width / height);
          }
        },
        () => {
          setAspectRatio(740 / 592);
        }
      );
    }
  }, [coverUri]);

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader
        title="Wellness Articles"
        onBackPress={() => navigation.goBack()}
      />

      {isLoading && !finalArticle.title ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.purple} />
        </View>
      ) : (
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
          {coverUri ? (
            <View style={styles.heroBannerContainer}>
              <Image
                source={{ uri: coverUri }}
                style={[styles.heroImage, { aspectRatio }]}
                resizeMode="contain"
              />
            </View>
          ) : null}




          <View style={styles.contentContainer}>
            <AppText style={styles.articleTitle}>{finalArticle.title}</AppText>
            {finalArticle.subtitle ? (
              <AppText style={styles.articleSubtitle}>{finalArticle.subtitle}</AppText>
            ) : null}

            <View style={styles.metaRow}>
              <View style={styles.readTimeRow}>
                <ClockIconSvg width={15} height={15} color={theme.colors.darkText} />
                <AppText style={styles.readTimeText}>{readTimeDisplay}</AppText>
              </View>

              {finalArticle.category ? (
                <View style={styles.categoryBadge}>
                  <AppText style={styles.categoryBadgeText}>
                    {finalArticle.category}
                  </AppText>
                </View>
              ) : null}
            </View>

            {finalArticle.publishedAt ? (
              <AppText style={styles.publishedDateText}>
                Published on {formatArticleDate(finalArticle.publishedAt)}
              </AppText>
            ) : null}

            {finalArticle.intro ? (
              <AppText style={styles.introText}>{finalArticle.intro}</AppText>
            ) : null}

            {finalArticle.content ? (
              <View>
                {finalArticle.content.split('\n\n').map((paragraph: string, idx: number) => (
                  <AppText key={idx} style={styles.contentParagraph}>
                    {paragraph}
                  </AppText>
                ))}
              </View>
            ) : null}

            {finalArticle.sections && finalArticle.sections.length > 0 ? (
              <>
                <View style={styles.dashedDivider} />
                {finalArticle.sections.map((section: any, idx: number) => (
                  <View key={idx} style={styles.sectionItem}>
                    <AppText style={styles.sectionTitle}>
                      {section.number ? `${section.number}. ` : ''}{section.title}
                    </AppText>
                    <AppText style={styles.sectionContent}>
                      {section.content}
                    </AppText>
                  </View>
                ))}
              </>
            ) : null}
          </View>
        </ScrollView>
      )}
    </ScreenWrapper>
  );
};
