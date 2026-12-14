import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { CategoryOption, FilterCriteria } from '../../types';
import { theme } from '../../config/theme';
import { CategoryTile } from './CategoryTile';
import { AppText } from '../common';
import { getCategoryVisual } from '../../assets/icons';

interface CategoryGridProps {
  categories?: any[];
  concerns?: any[];
  isLoading?: boolean;
  onSelectCategory?: (category: CategoryOption) => void;
  filterQuery?: string;
  activeFilters?: FilterCriteria | null;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  concerns,
  isLoading = false,
  onSelectCategory,
  filterQuery,
  activeFilters: _activeFilters,
}) => {
  const baseCategories = useMemo<CategoryOption[]>(() => {
    const rawList =
      Array.isArray(categories) && categories.length > 0
        ? categories
        : Array.isArray(concerns) && concerns.length > 0
        ? concerns
        : [];

    if (rawList.length === 0) {
      return [];
    }
    return rawList.map((item: any, idx: number) => {
      const id =
        typeof item === 'string'
          ? item
          : String(item.id || item._id || item.name || item.label || idx);
      const name =
        typeof item === 'string'
          ? item
          : String(item.name || item.label || item.title || 'Counseling');
      const label =
        typeof item === 'string'
          ? item
          : String(item.label || item.name || name);

      const visual = getCategoryVisual(label || name, idx);

      return {
        id,
        name,
        label,
        IconComp: visual.IconComp,
        bgColor: visual.bgColor,
        subCategories: Array.isArray(item.subCategories) ? item.subCategories : [],
      };
    });
  }, [categories, concerns]);

  const filteredCategories = useMemo(() => {
    if (!filterQuery || !filterQuery.trim()) {
      return baseCategories;
    }
    const query = filterQuery.toLowerCase().trim();
    return baseCategories.filter((cat) =>
      cat.name.toLowerCase().includes(query),
    );
  }, [baseCategories, filterQuery]);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Category</Text>

      {isLoading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="small" color={theme.colors.purple} />
        </View>
      ) : filteredCategories.length > 0 ? (
        <View style={styles.gridContainer}>
          {filteredCategories.map((cat, idx) => (
            <CategoryTile
              key={`cat-grid-${cat.id || idx}`}
              category={cat}
              onPress={onSelectCategory}
            />
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <AppText style={styles.emptyText}>No categories found</AppText>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 20,
    color: theme.colors.dark,
    marginBottom: 10,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: 8,
    rowGap: 12,
  },
  emptyContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.gray,
  },
});
