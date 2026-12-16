import React from 'react';
import {
  View,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import HeartIconSvg from '../../../../assets/icons/heartIcon.svg';
import { usePublicPageQuery } from '../../../../hooks';
import {
  PublicPageBlock,
  PublicPageSection,
} from '../../../../types/api/publicPageTypes';
import { styles } from './styles';

export const AboutUsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const {
    data: pageData,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = usePublicPageQuery('about-us');

  const renderParagraphWithLinks = (text: string, keyPrefix: string) => {
    const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
    const parts = text.split(emailRegex);

    return (
      <AppText key={keyPrefix} style={styles.paragraph}>
        {parts.map((part, index) => {
          if (emailRegex.test(part)) {
            return (
              <AppText
                key={`${keyPrefix}-email-${index}`}
                style={styles.clickableLink}
                onPress={() => Linking.openURL(`mailto:${part}`)}
              >
                {part}
              </AppText>
            );
          }
          return part;
        })}
      </AppText>
    );
  };

  const renderBlock = (block: PublicPageBlock, bIdx: number) => {
    switch (block.type) {
      case 'subheading':
        return (
          <AppText key={`block-${bIdx}`} style={styles.subheading}>
            {block.text}
          </AppText>
        );

      case 'paragraph':
        return renderParagraphWithLinks(block.text, `block-${bIdx}`);

      case 'bullets':
        return (
          <View key={`block-${bIdx}`} style={styles.bulletList}>
            {block.items?.map((item, iIdx) => (
              <View key={`bullet-${iIdx}`} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <View style={styles.bulletTextContainer}>
                  {renderParagraphWithLinks(item, `bullet-text-${iIdx}`)}
                </View>
              </View>
            ))}
          </View>
        );

      default:
        return null;
    }
  };

  const renderSection = (section: PublicPageSection, sIdx: number) => {
    return (
      <View key={`section-${sIdx}`} style={styles.section}>
        {Boolean(section.heading) && (
          <AppText style={styles.sectionHeading}>{section.heading}</AppText>
        )}
        {section.blocks?.map((block, bIdx) => renderBlock(block, bIdx))}
      </View>
    );
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader title="About US" onBackPress={() => navigation.goBack()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={theme.colors.purple}
            colors={[theme.colors.purple]}
          />
        }
      >
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../../assets/logos/logo.webp')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>

        {isLoading && !pageData ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.colors.purple} />
            <AppText style={styles.loadingText}>Loading About Us...</AppText>
          </View>
        ) : isError && !pageData ? (
          <View style={styles.centerContainer}>
            <AppText style={styles.errorTitle}>Unable to Load Content</AppText>
            <AppText style={styles.errorMessage}>
              Something went wrong while loading About Us. Please check your connection and try again.
            </AppText>
            <TouchableOpacity
              style={styles.retryButton}
              activeOpacity={0.8}
              onPress={() => refetch()}
            >
              <AppText style={styles.retryButtonText}>Retry</AppText>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.contentContainer}>
            {Boolean(pageData?.title) && (
              <AppText style={styles.mainTitle}>{pageData?.title}</AppText>
            )}

            {pageData?.sections?.map((section, sIdx) =>
              renderSection(section, sIdx),
            )}

            <View style={styles.taglineRow}>
              <AppText style={styles.taglineText}>
                Welzaa — Support for a better you..
              </AppText>
              <HeartIconSvg
                width={16}
                height={16}
                color={theme.colors.blueWave}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};
