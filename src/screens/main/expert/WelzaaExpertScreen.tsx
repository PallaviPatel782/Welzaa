import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, StatusBar, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { AppHeader } from '../../../components/common';
import {
  WelzaaProfileSlider,
  ExpertSearchBar,
  CategoryGrid,
  FilterSortingModal,
  ActiveFilterChips,
  SubCategoryModal,
} from '../../../components/expert';
import { theme } from '../../../config/theme';
import { CategoryOption, ExpertData } from '../../../types';
import {
  useExpertCategoriesQuery,
  useExpertsInfiniteQuery,
} from '../../../hooks/queries/useExpertQueries';
import { mapApiExpertToUiExpert } from '../../../services/expertService';

export const WelzaaExpertScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const [searchText, setSearchText] = useState<string>('');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState<boolean>(false);
  const [activeFilters, setActiveFilters] = useState<any>(null);

  const [selectedCategoryForSub, setSelectedCategoryForSub] = useState<CategoryOption | null>(null);
  const [isSubCategoryModalVisible, setIsSubCategoryModalVisible] = useState<boolean>(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState<boolean>(false);

  const categoriesQuery = useExpertCategoriesQuery();
  const rawCategories = categoriesQuery.data?.data;
  const categoriesList = Array.isArray(rawCategories) ? rawCategories : undefined;

  const expertsQuery = useExpertsInfiniteQuery({
    expertType: 'welzaa',
    limit: 10,
    sort: 'rating',
  });
  const sliderExperts = useMemo<ExpertData[]>(() => {
    const pages = expertsQuery.data?.pages || [];
    const items: ExpertData[] = [];
    pages.forEach((page) => {
      (page.data || []).forEach((item) => {
        items.push(mapApiExpertToUiExpert(item, activeFilters?.duration || 15));
      });
    });
    return items;
  }, [expertsQuery.data?.pages, activeFilters?.duration]);

  useEffect(() => {
    if (route.params?.initialCategory !== undefined) {
      setSearchText(route.params.initialCategory || '');
    }
  }, [route.params?.initialCategory]);

  const handleApplyFiltersFromModal = (filters: any) => {
    setIsFilterModalVisible(false);
    setActiveFilters(filters);
  };

  const handleSelectCategory = (category: CategoryOption) => {
    const rawSubs = category.subCategories || [];
    if (rawSubs.length > 0) {
      setSelectedCategoryForSub(category);
      setIsSubCategoryModalVisible(true);
    } else {
      navigation.navigate('BookSessionWelzaaInstant', {
        category: {
          id: category.id,
          name: category.label || category.name,
          label: category.label || category.name,
          bgColor: category.bgColor,
        },
        categoryId: category.id,
        subCategory: undefined,
        filters: activeFilters,
      });
    }
  };

  const handleSelectSubCategory = (
    category: CategoryOption,
    subCategory?: string,
  ) => {
    setIsSubCategoryModalVisible(false);
    navigation.navigate('BookSessionWelzaaInstant', {
      category: {
        id: category.id,
        name: category.label || category.name,
        label: category.label || category.name,
        bgColor: category.bgColor,
      },
      categoryId: category.id,
      subCategory: subCategory || undefined,
      filters: activeFilters,
    });
  };

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topSectionWrapper}>
        <LinearGradient
          colors={[theme.colors.gradientIceStart, theme.colors.gradientLilacMid, theme.colors.gradientSkyEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientHeader}
        >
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

            <WelzaaProfileSlider
              experts={sliderExperts}
              isLoading={expertsQuery.isLoading}
              onPressExpert={(exp) =>
                navigation.navigate('ExpertDetail', {
                  expertId: exp.id,
                  expert: exp,
                  category: exp.categoryTag,
                })
              }
            />

            <ExpertSearchBar
              searchText={searchText}
              onChangeText={setSearchText}
              onFilterPress={() => setIsFilterModalVisible(true)}
              placeholder="Search by Categories"
            />

            <ActiveFilterChips
              filters={activeFilters}
              onRemoveFilter={(updated) => setActiveFilters(updated)}
              onClearAll={() => setActiveFilters(null)}
            />
          </SafeAreaView>
        </LinearGradient>
      </View>

      <ScrollView
        style={styles.listContainer}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefreshing}
            onRefresh={async () => {
              setIsManualRefreshing(true);
              try {
                await Promise.all([
                  categoriesQuery.refetch(),
                  expertsQuery.refetch(),
                ]);
              } finally {
                setIsManualRefreshing(false);
              }
            }}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <CategoryGrid
          categories={categoriesList}
          isLoading={categoriesQuery.isLoading}
          filterQuery={searchText}
          activeFilters={activeFilters}
          onSelectCategory={handleSelectCategory}
        />
      </ScrollView>

      <SubCategoryModal
        visible={isSubCategoryModalVisible}
        category={selectedCategoryForSub}
        onClose={() => setIsSubCategoryModalVisible(false)}
        onSelectSubCategory={handleSelectSubCategory}
      />

      <FilterSortingModal
        visible={isFilterModalVisible}
        isWelzaa={true}
        initialFilters={activeFilters}
        onClose={() => setIsFilterModalVisible(false)}
        onApplyFilters={handleApplyFiltersFromModal}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  topSectionWrapper: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: theme.colors.skyMist,
    elevation: 3,
    shadowColor: theme.colors.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  gradientHeader: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  listContainer: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  listContent: {
    paddingBottom: 36,
    paddingTop: 8,
  },
});
