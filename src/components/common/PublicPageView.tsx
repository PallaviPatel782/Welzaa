import React from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Linking,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../layout';
import { AppHeader } from './AppHeader';
import { AppText } from './AppText';
import { theme } from '../../config/theme';
import { usePublicPageQuery } from '../../hooks';
import {
  PublicPageBlock,
  PublicPageSection,
} from '../../types/api/publicPageTypes';
import HeadsetIconSvg from '../../assets/icons/headsetIcon.svg';
import PhoneCallIconSvg from '../../assets/icons/phoneCallIcon.svg';

interface PublicPageViewProps {
  pageSlug: string;
  fallbackTitle: string;
  onBack?: () => void;
}

const formatEffectiveDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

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

export const PublicPageView: React.FC<PublicPageViewProps> = ({
  pageSlug,
  fallbackTitle,
  onBack,
}) => {
  const navigation = useNavigation<any>();
  const {
    data: pageData,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = usePublicPageQuery(pageSlug);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const is404 =
    (error as any)?.statusCode === 404 ||
    (error as any)?.message?.toLowerCase()?.includes('not found') ||
    (error as any)?.message?.toLowerCase()?.includes('unpublished');

  const renderBlock = (block: PublicPageBlock, blockIndex: number) => {
    switch (block.type) {
      case 'paragraph':
        return renderParagraphWithLinks(block.text, `block-${blockIndex}`);

      case 'subheading':
        return (
          <AppText key={`subheading-${blockIndex}`} style={styles.subheading}>
            {block.text}
          </AppText>
        );

      case 'bullets':
        return (
          <View key={`bullets-${blockIndex}`} style={styles.bulletList}>
            {block.items.map((item, itemIdx) => (
              <View key={`item-${itemIdx}`} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <View style={styles.bulletContent}>
                  {renderParagraphWithLinks(item, `bullet-${itemIdx}`)}
                </View>
              </View>
            ))}
          </View>
        );

      case 'table': {
        const totalCols = block.headers?.length || (block.rows?.[0]?.length ?? 1);
        const getColumnWidth = (cIdx: number) => {
          if (totalCols === 2) {
            return cIdx === 0 ? 150 : 220;
          }
          if (totalCols === 3) {
            return cIdx === 0 ? 130 : 180;
          }
          return 150;
        };

        return (
          <ScrollView
            key={`table-${blockIndex}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tableScroll}
            contentContainerStyle={styles.tableContentContainer}
          >
            <View style={styles.table}>
              {block.headers && block.headers.length > 0 && (
                <View style={styles.tableHeaderRow}>
                  {block.headers.map((header, hIdx) => (
                    <View
                      key={`header-${hIdx}`}
                      style={[
                        styles.tableHeaderCell,
                        { width: getColumnWidth(hIdx) },
                      ]}
                    >
                      <AppText style={styles.tableHeaderText}>{header}</AppText>
                    </View>
                  ))}
                </View>
              )}

              {block.rows &&
                block.rows.map((row, rIdx) => (
                  <View
                    key={`row-${rIdx}`}
                    style={[
                      styles.tableRow,
                      rIdx % 2 === 1 && styles.tableRowAlternate,
                    ]}
                  >
                    {row.map((cell, cIdx) => (
                      <View
                        key={`cell-${cIdx}`}
                        style={[
                          styles.tableCell,
                          { width: getColumnWidth(cIdx) },
                        ]}
                      >
                        <AppText style={styles.tableCellText}>{cell}</AppText>
                      </View>
                    ))}
                  </View>
                ))}
            </View>
          </ScrollView>
        );
      }

      default:
        return null;
    }
  };

  const renderSection = (section: PublicPageSection, sectionIndex: number) => {
    return (
      <View key={`section-${sectionIndex}`} style={styles.sectionContainer}>
        {Boolean(section.heading) && (
          <AppText style={styles.sectionHeading}>{section.heading}</AppText>
        )}
        {section.blocks?.map((block, blockIndex) =>
          renderBlock(block, blockIndex),
        )}
      </View>
    );
  };

  const headerTitle = pageData?.title || fallbackTitle;
  const effectiveDate = pageData?.effectiveDate;
  const version = pageData?.version;

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader title={headerTitle} onBackPress={handleBack} />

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
        {isLoading && !pageData ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.colors.purple} />
            <AppText style={styles.loadingText}>Loading {fallbackTitle}...</AppText>
          </View>
        ) : isError && !pageData ? (
          <View style={styles.centerContainer}>
            <AppText style={styles.errorTitle}>
              {is404 ? 'Page Not Found' : 'Unable to Load Page'}
            </AppText>
            <AppText style={styles.errorMessage}>
              {is404
                ? 'The requested page is unpublished or not available at this time.'
                : 'Something went wrong while loading the content. Please check your connection and try again.'}
            </AppText>
            {!is404 && (
              <TouchableOpacity
                style={styles.retryButton}
                activeOpacity={0.8}
                onPress={() => refetch()}
              >
                <AppText style={styles.retryButtonText}>Retry</AppText>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <>
            <View style={styles.pageHeaderBox}>
              <AppText style={styles.pageTitle}>{headerTitle}</AppText>

              <View style={styles.metaRow}>
                {Boolean(effectiveDate) && (
                  <View style={styles.metaBadge}>
                    <AppText style={styles.metaBadgeText}>
                      Effective {formatEffectiveDate(effectiveDate)}
                    </AppText>
                  </View>
                )}

                {Boolean(version) && (
                  <View style={styles.versionBadge}>
                    <AppText style={styles.versionBadgeText}>
                      v{version}
                    </AppText>
                  </View>
                )}
              </View>
            </View>

            {pageData?.sections && pageData.sections.length > 0 ? (
              pageData.sections.map((section, sIdx) =>
                renderSection(section, sIdx),
              )
            ) : (
              <View style={styles.emptyContainer}>
                <AppText style={styles.emptyText}>No content available.</AppText>
              </View>
            )}

            <View style={styles.contactCard}>
              <AppText style={styles.contactTitle}>Have questions or need support?</AppText>
              <AppText style={styles.contactSubtitle}>
                Our team is here to help with any inquiries regarding our policies or services.
              </AppText>

              <TouchableOpacity
                style={styles.contactRow}
                activeOpacity={0.7}
                onPress={() => Linking.openURL('mailto:support@welzaa.com')}
              >
                <View style={styles.iconCircle}>
                  <HeadsetIconSvg width={18} height={18} color={theme.colors.purple} />
                </View>
                <View style={styles.contactTextWrapper}>
                  <AppText style={styles.contactLabel}>Email Support</AppText>
                  <AppText style={styles.contactValue}>support@welzaa.com</AppText>
                </View>
              </TouchableOpacity>

              <View style={styles.contactRow}>
                <View style={styles.iconCircle}>
                  <PhoneCallIconSvg width={18} height={18} color={theme.colors.purple} />
                </View>
                <View style={styles.contactTextWrapper}>
                  <AppText style={styles.contactLabel}>Company</AppText>
                  <AppText style={styles.contactValue}>
                    Welzaa Business Solutions Pvt. Ltd.
                  </AppText>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 48,
  },
  centerContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.gray,
    marginTop: 12,
  },
  errorTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.dark,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorMessage: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: theme.colors.darkText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: theme.colors.purple,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: theme.colors.white,
  },
  pageHeaderBox: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderGray,
  },
  pageTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    color: theme.colors.dark,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaBadge: {
    backgroundColor: theme.colors.softPurpleLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaBadgeText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 12,
    color: theme.colors.purple,
  },
  versionBadge: {
    backgroundColor: theme.colors.borderLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
  },
  versionBadgeText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.subtextSlate,
  },
  sectionContainer: {
    marginBottom: 22,
  },
  sectionHeading: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.dark,
    marginBottom: 8,
    lineHeight: 22,
  },
  subheading: {
    fontFamily: theme.fonts.bold,
    fontSize: 14.5,
    color: theme.colors.dark,
    marginTop: 10,
    marginBottom: 4,
  },
  paragraph: {
    fontFamily: theme.fonts.regular,
    fontSize: 13.5,
    color: theme.colors.darkText,
    lineHeight: 21,
    marginBottom: 8,
  },
  clickableLink: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.purple,
    textDecorationLine: 'underline',
  },
  bulletList: {
    marginTop: 2,
    marginBottom: 8,
    paddingLeft: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.purple,
    marginTop: 7,
    marginRight: 10,
  },
  bulletContent: {
    flex: 1,
  },
  tableScroll: {
    marginVertical: 12,
  },
  tableContentContainer: {
    minWidth: '100%',
  },
  table: {
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: theme.colors.white,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.headerCream,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderGray,
  },
  tableHeaderCell: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 120,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: theme.colors.borderGray,
  },
  tableHeaderText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.dark,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  tableRowAlternate: {
    backgroundColor: theme.colors.bgLight,
  },
  tableCell: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 120,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: theme.colors.borderLight,
  },
  tableCellText: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.darkText,
    lineHeight: 18,
  },
  emptyContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: theme.colors.gray,
  },
  contactCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: theme.colors.cardCream,
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
  },
  contactTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.dark,
    marginBottom: 4,
  },
  contactSubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.darkText,
    lineHeight: 18,
    marginBottom: 14,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.colors.softPurpleLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  contactTextWrapper: {
    flex: 1,
  },
  contactLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 11.5,
    color: theme.colors.gray,
  },
  contactValue: {
    fontFamily: theme.fonts.bold,
    fontSize: 13.5,
    color: theme.colors.dark,
  },
});
