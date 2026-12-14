import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { useFaqsQuery } from '../../../../hooks';
import { FaqItem } from '../../../../types/api/faqTypes';
import ChevronDownSvg from '../../../../assets/icons/chevronDown.svg';
import { styles } from './styles';

export const FaqScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: faqsResponse, isLoading, isError, refetch, isRefetching } = useFaqsQuery();

  const rawData = faqsResponse?.data;
  const faqs: FaqItem[] = (Array.isArray(rawData) ? rawData : (Array.isArray(faqsResponse) ? faqsResponse : [])) as FaqItem[];

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader title="FAQ" onBackPress={() => navigation.goBack()} />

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
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.colors.purple} />
          </View>
        ) : isError ? (
          <View style={styles.centerContainer}>
            <AppText style={styles.emptyText}>
              Failed to load FAQs. Please try again.
            </AppText>
            <TouchableOpacity
              style={styles.retryButton}
              activeOpacity={0.8}
              onPress={() => refetch()}
            >
              <AppText style={styles.retryButtonText}>Retry</AppText>
            </TouchableOpacity>
          </View>
        ) : faqs.length === 0 ? (
          <View style={styles.centerContainer}>
            <AppText style={styles.emptyText}>No FAQs available at the moment.</AppText>
          </View>
        ) : (
          <View style={styles.faqList}>
            {faqs.map((item, index) => {
              const itemId = item.id || item._id || `faq-${index}`;
              const isExpanded = expandedId === itemId;
              return (
                <View key={itemId} style={styles.faqItemContainer}>
                  <TouchableOpacity
                    style={styles.faqHeaderRow}
                    activeOpacity={0.7}
                    onPress={() => toggleExpand(itemId)}
                  >
                    <AppText style={styles.questionText}>{item.question}</AppText>
                    <View
                      style={{
                        transform: [{ rotate: isExpanded ? '180deg' : '0deg' }],
                      }}
                    >
                      <ChevronDownSvg
                        width={18}
                        height={18}
                        color={theme.colors.darkText}
                      />
                    </View>
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.answerContainer}>
                      <AppText style={styles.answerText}>{item.answer}</AppText>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};
