import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { AppHeader, AppText } from '../../../components/common';
import {
  ExpertSearchBar,
  ExpertCard,
  FilterSortingModal,
  ActiveFilterChips,
} from '../../../components/expert';
import { useDebounce } from '../../../hooks';
import {
  useExpertCategoriesQuery,
  useExpertsInfiniteQuery,
} from '../../../hooks/queries/useExpertQueries';
import { mapApiExpertToUiExpert } from '../../../services/expertService';
import {
  ExpertListQueryParams,
  ExpertTypeParam,
} from '../../../types/api/expertTypes';
import { ExpertData, FilterCriteria } from '../../../types/expert';
import { theme } from '../../../config/theme';
import { getErrorMessage } from '../../../utils/error';
import { handleExpertApiError } from '../../../utils/expertErrorHelper';
import useAuthStore from '../../../store/useAuthStore';
import { isOrganizationUser } from '../../../utils/orgHelper';
import { WelzaaExpertScreen } from './WelzaaExpertScreen';
import { styles } from './styles';

export const ExpertScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const storeUser = useAuthStore((s) => s.user);
  const isOrgUser = isOrganizationUser(storeUser);

  const [viewMode, setViewMode] = useState<ExpertTypeParam>(
    route.params?.viewMode === 'welzaa' || route.params?.initialType === 'welzaa'
      ? 'welzaa'
      : 'marketplace',
  );
  const [searchText, setSearchText] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    route.params?.category || route.params?.categoryName || route.params?.initialCategory,
  );
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | undefined>(
    route.params?.subCategory,
  );
  const [isFilterModalVisible, setIsFilterModalVisible] =
    useState<boolean>(false);
  const [activeFilters, setActiveFilters] = useState<FilterCriteria | null>(
    null,
  );

  const categoriesQuery = useExpertCategoriesQuery();
  const debouncedSearch = useDebounce(searchText.trim(), 350);
  const lastHandledErrorRef = useRef<unknown>(null);
  const lastFocusRefreshRef = useRef<number>(0);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  useEffect(() => {
    if (route.params?.viewMode) {
      setViewMode(route.params.viewMode === 'welzaa' ? 'welzaa' : 'marketplace');
    } else if (route.params?.initialType === 'welzaa') {
      setViewMode('welzaa');
    }

    if (route.params?.category !== undefined) {
      setSelectedCategory(route.params.category);
    } else if (route.params?.categoryName) {
      setSelectedCategory(route.params.categoryName);
    } else if (route.params?.initialCategory) {
      setSelectedCategory(route.params.initialCategory);
    }

    if (route.params?.subCategory !== undefined) {
      setSelectedSubCategory(route.params.subCategory);
    }
  }, [
    route.params?.viewMode,
    route.params?.initialType,
    route.params?.category,
    route.params?.categoryName,
    route.params?.subCategory,
    route.params?.initialCategory,
  ]);

  const activeCategoryItem = useMemo(() => {
    if (!selectedCategory || !categoriesQuery.data?.data) return null;
    return categoriesQuery.data.data.find(
      (c) =>
        c.label?.toLowerCase() === selectedCategory.toLowerCase() ||
        c.name?.toLowerCase() === selectedCategory.toLowerCase(),
    );
  }, [selectedCategory, categoriesQuery.data?.data]);

  const subCategoriesList = useMemo(() => {
    if (!activeCategoryItem?.subCategories) return [];
    return activeCategoryItem.subCategories
      .map((s: any) => (typeof s === 'string' ? s : s?.label || s?.name || ''))
      .filter((label: string) => Boolean(label && label.trim()));
  }, [activeCategoryItem]);

  const selectedDuration = activeFilters?.duration || 15;

  const queryParams = useMemo<Omit<ExpertListQueryParams, 'page'>>(() => {
    const modeParam =
      activeFilters?.mode && activeFilters.mode !== 'Both'
        ? (activeFilters.mode.toLowerCase() as 'online' | 'offline')
        : undefined;

    return {
      expertType: isOrgUser ? 'welzaa' : 'marketplace',
      search: debouncedSearch || undefined,
      specialization:
        activeFilters?.specializations &&
        activeFilters.specializations.length > 0
          ? activeFilters.specializations.join(',')
          : undefined,
      language:
        activeFilters?.languages && activeFilters.languages.length > 0
          ? activeFilters.languages.join(',')
          : undefined,
      mode: modeParam,
      duration: selectedDuration,
      minPrice:
        activeFilters?.priceMax !== undefined &&
        activeFilters?.priceMax !== null
          ? activeFilters.priceMin
          : undefined,
      maxPrice:
        activeFilters?.priceMax !== undefined &&
        activeFilters?.priceMax !== null
          ? activeFilters.priceMax
          : undefined,
      minRating:
        activeFilters?.ratingMin && activeFilters.ratingMin > 0
          ? activeFilters.ratingMin
          : undefined,
      category: (activeCategoryItem ? activeCategoryItem.name : selectedCategory) || activeFilters?.category || undefined,
      subCategory: selectedSubCategory || activeFilters?.subCategory || undefined,
      sort: activeFilters?.sort || 'rating',
      limit: 10,
    };
  }, [
    debouncedSearch,
    activeFilters,
    selectedDuration,
    selectedCategory,
    selectedSubCategory,
    activeCategoryItem,
    isOrgUser,
  ]);

  const expertsQuery = useExpertsInfiniteQuery(
    queryParams,
    !isOrgUser && viewMode === 'marketplace',
  );
  const { refetch: refetchExperts } = expertsQuery;

  useFocusEffect(
    useCallback(() => {
      if (isOrgUser || viewMode !== 'marketplace') return;
      const now = Date.now();
      if (now - lastFocusRefreshRef.current > 1500) {
        lastFocusRefreshRef.current = now;
        refetchExperts();
      }
    }, [isOrgUser, viewMode, refetchExperts]),
  );

  useEffect(() => {
    if (
      expertsQuery.isError &&
      expertsQuery.error &&
      lastHandledErrorRef.current !== expertsQuery.error
    ) {
      lastHandledErrorRef.current = expertsQuery.error;
      handleExpertApiError(expertsQuery.error, navigation);
    }
  }, [expertsQuery.isError, expertsQuery.error, navigation]);

  const expertsList = useMemo<ExpertData[]>(() => {
    const pages = expertsQuery.data?.pages || [];
    const seen = new Set<string>();
    const combined: ExpertData[] = [];

    pages.forEach((page) => {
      (page.data || []).forEach((item) => {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          combined.push(mapApiExpertToUiExpert(item, selectedDuration));
        }
      });
    });

    return combined;
  }, [expertsQuery.data?.pages, selectedDuration]);

  const paginationMeta = useMemo(() => {
    const pages = expertsQuery.data?.pages || [];
    const lastPage = pages[pages.length - 1];
    const total = Number(lastPage?.total ?? expertsList.length);
    const currentPage = Number(lastPage?.page ?? (pages.length || 1));
    const totalPages = Number(lastPage?.totalPages ?? 1);
    return { total, currentPage, totalPages };
  }, [expertsQuery.data?.pages, expertsList.length]);

  const handleLoadMore = () => {
    if (expertsQuery.hasNextPage && !expertsQuery.isFetchingNextPage) {
      expertsQuery.fetchNextPage();
    }
  };

  const handleClearCategory = () => {
    setSelectedCategory(undefined);
    setSelectedSubCategory(undefined);
    navigation.setParams?.({
      category: undefined,
      categoryName: undefined,
      subCategory: undefined,
      initialCategory: undefined,
    });
  };

  const handleClearAllFilters = () => {
    setActiveFilters(null);
    setSelectedCategory(undefined);
    setSelectedSubCategory(undefined);
    setSearchText('');
    navigation.setParams?.({
      category: undefined,
      categoryName: undefined,
      subCategory: undefined,
      initialCategory: undefined,
    });
  };

  const renderExpertItem = ({ item }: { item: ExpertData }) => (
    <ExpertCard
      expert={item}
      selectedDuration={selectedDuration}
      hidePrice={isOrgUser}
      onPress={(selectedExp) => {
        navigation.navigate('ExpertDetail', {
          expertId: selectedExp.id,
          expert: selectedExp,
          category: activeCategoryItem?.name || selectedCategory,
          subCategory: selectedSubCategory,
        });
      }}
    />
  );

  if (isOrgUser || viewMode === 'welzaa') {
    return <WelzaaExpertScreen />;
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topSection}>
        <SafeAreaView edges={['top']}>
          <AppHeader
            title="Expert"
            showBack={true}
            backgroundColor="transparent"
            onBackPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('Home');
              }
            }}
          />

          <ExpertSearchBar
            searchText={searchText}
            onChangeText={setSearchText}
            onFilterPress={() => setIsFilterModalVisible(true)}
            placeholder="Search by Categories"
          />

          {!selectedCategory && categoriesQuery.data?.data && categoriesQuery.data.data.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subCategoryChipsScroll}
            >
              <TouchableOpacity
                style={[
                  styles.subCategoryChip,
                  styles.subCategoryChipActive,
                ]}
                activeOpacity={0.8}
              >
                <AppText
                  style={[
                    styles.subCategoryChipText,
                    styles.subCategoryChipTextActive,
                  ]}
                >
                  All
                </AppText>
              </TouchableOpacity>
              {categoriesQuery.data.data.map((cat, idx) => {
                const label = cat.label || cat.name || '';
                return (
                  <TouchableOpacity
                    key={`cat-chip-${cat.name || label || idx}`}
                    style={styles.subCategoryChip}
                    activeOpacity={0.8}
                    onPress={() => setSelectedCategory(cat.name || label)}
                  >
                    <AppText style={styles.subCategoryChipText}>
                      {label}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : null}

          {selectedCategory ? (
            <View style={styles.activeFilterHeader}>
              <AppText style={styles.activeFilterTitle} numberOfLines={1}>
                Category:{' '}
                <AppText style={styles.activeFilterHighlight}>
                  {selectedCategory}
                  {selectedSubCategory ? ` > ${selectedSubCategory}` : ''}
                </AppText>
              </AppText>
              <TouchableOpacity
                style={styles.clearCategoryBtn}
                onPress={handleClearCategory}
              >
                <AppText style={styles.clearCategoryText}>Clear</AppText>
              </TouchableOpacity>
            </View>
          ) : null}

          {subCategoriesList.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subCategoryChipsScroll}
            >
              <TouchableOpacity
                style={[
                  styles.subCategoryChip,
                  !selectedSubCategory && styles.subCategoryChipActive,
                ]}
                onPress={() => setSelectedSubCategory(undefined)}
              >
                <AppText
                  style={[
                    styles.subCategoryChipText,
                    !selectedSubCategory && styles.subCategoryChipTextActive,
                  ]}
                >
                  All
                </AppText>
              </TouchableOpacity>
              {subCategoriesList.map((subLabel) => {
                const isSelected = selectedSubCategory === subLabel;
                return (
                  <TouchableOpacity
                    key={subLabel}
                    style={[
                      styles.subCategoryChip,
                      isSelected && styles.subCategoryChipActive,
                    ]}
                    onPress={() =>
                      setSelectedSubCategory(isSelected ? undefined : subLabel)
                    }
                  >
                    <AppText
                      style={[
                        styles.subCategoryChipText,
                        isSelected && styles.subCategoryChipTextActive,
                      ]}
                    >
                      {subLabel}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : null}

          <ActiveFilterChips
            filters={activeFilters}
            onRemoveFilter={(updated) => setActiveFilters(updated)}
            onClearAll={handleClearAllFilters}
          />
        </SafeAreaView>
      </View>

      {expertsQuery.isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.purple} />
        </View>
      ) : expertsQuery.isError && expertsList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AppText variant="subtitle" style={styles.emptyTitle}>
            Unable to Load Experts
          </AppText>
          <AppText variant="caption" style={styles.errorText}>
            {getErrorMessage(
              expertsQuery.error,
              'Something went wrong while fetching experts.',
            )}
          </AppText>
          <TouchableOpacity
            style={styles.retryBtn}
            activeOpacity={0.85}
            onPress={() => expertsQuery.refetch()}
          >
            <AppText style={styles.retryBtnText}>Retry</AppText>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={expertsList}
          keyExtractor={(item) => item.id}
          renderItem={renderExpertItem}
          style={styles.listContainer}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            expertsList.length > 0 ? (
              <View style={styles.paginationSummaryRow}>
                <AppText style={styles.paginationSummaryText}>
                  Showing {expertsList.length} of {paginationMeta.total}{' '}
                  {paginationMeta.total === 1 ? 'expert' : 'experts'}
                </AppText>
                {paginationMeta.totalPages > 1 ? (
                  <AppText style={styles.paginationSummaryText}>
                    Page {paginationMeta.currentPage} of {paginationMeta.totalPages}
                  </AppText>
                ) : null}
              </View>
            ) : undefined
          }
          refreshControl={
            <RefreshControl
              refreshing={isManualRefreshing}
              onRefresh={async () => {
                setIsManualRefreshing(true);
                try {
                  await Promise.all([
                    expertsQuery.refetch(),
                    categoriesQuery.refetch(),
                  ]);
                } finally {
                  setIsManualRefreshing(false);
                }
              }}
              colors={[theme.colors.purple]}
              tintColor={theme.colors.purple}
            />
          }
          ListFooterComponent={
            expertsQuery.isFetchingNextPage ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={theme.colors.purple} />
              </View>
            ) : expertsQuery.hasNextPage ? (
              <View style={styles.footerLoader}>
                <TouchableOpacity
                  style={styles.loadMoreBtn}
                  activeOpacity={0.8}
                  onPress={handleLoadMore}
                >
                  <AppText style={styles.loadMoreBtnText}>Load More Experts</AppText>
                </TouchableOpacity>
              </View>
            ) : expertsList.length > 0 && paginationMeta.totalPages > 1 ? (
              <View style={styles.footerLoader}>
                <AppText style={styles.footerEndText}>All experts loaded</AppText>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AppText variant="subtitle" style={styles.emptyTitle}>
                No experts available right now
              </AppText>
              <AppText variant="caption" style={styles.emptySubtitle}>
                {selectedCategory
                  ? 'No experts found for this category.'
                  : searchText.trim() || activeFilters
                    ? 'Try adjusting your search query, category, or filters.'
                    : 'Please check back shortly or pull down to refresh.'}
              </AppText>
              {selectedCategory ? (
                <TouchableOpacity
                  style={styles.emptyActionBtn}
                  activeOpacity={0.85}
                  onPress={handleClearCategory}
                >
                  <AppText style={styles.emptyActionBtnText}>Clear Category</AppText>
                </TouchableOpacity>
              ) : null}
            </View>
          }
        />
      )}

      <FilterSortingModal
        visible={isFilterModalVisible}
        isWelzaa={false}
        initialFilters={activeFilters}
        onClose={() => setIsFilterModalVisible(false)}
        onApplyFilters={(filters) => {
          setIsFilterModalVisible(false);
          setActiveFilters(filters);
        }}
      />
    </View>
  );
};
