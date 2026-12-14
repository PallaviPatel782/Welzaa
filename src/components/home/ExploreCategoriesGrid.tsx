import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { theme } from '../../config/theme';
import { getCategoryVisual, MoreSvg } from '../../assets/icons';

export interface CategoryItem {
  id: string;
  name?: string;
  label: string;
  Icon: React.FC<any>;
  bgColor: string;
  isMore?: boolean;
  subCategories?: any[];
}

interface ExploreCategoriesGridProps {
  categories?: any[];
  concerns?: any[];
  isLoading?: boolean;
  onSelectCategory?: (category: CategoryItem) => void;
}

export const ExploreCategoriesGrid: React.FC<ExploreCategoriesGridProps> = ({
  categories,
  concerns,
  isLoading = false,
  onSelectCategory,
}) => {
  const displayCategories = useMemo<CategoryItem[]>(() => {
    const rawList =
      Array.isArray(categories) && categories.length > 0
        ? categories
        : Array.isArray(concerns) && concerns.length > 0
          ? concerns
          : [];

    if (rawList.length === 0) {
      return [];
    }

    const maxItems = rawList.length > 7 ? 7 : rawList.length;
    const mapped = rawList.slice(0, maxItems).map((item: any, idx: number) => {
      const name =
        typeof item === 'string'
          ? item
          : String(item.name || item.label || '');
      const label =
        typeof item === 'string'
          ? item
          : String(item.label || item.name || 'Category');
      const id =
        typeof item === 'string'
          ? item
          : String(item.id || item._id || item.name || label || idx);

      const visual = getCategoryVisual(label || name, idx);

      return {
        id,
        name,
        label,
        Icon: visual.IconComp,
        bgColor: visual.bgColor,
        subCategories: Array.isArray(item.subCategories) ? item.subCategories : [],
      };
    });

    if (rawList.length > 7) {
      return [
        ...mapped,
        {
          id: 'more',
          name: 'More',
          label: 'More',
          Icon: MoreSvg,
          bgColor: theme.colors.softAmber,
          isMore: true,
        },
      ];
    }

    return mapped;
  }, [categories, concerns]);

  if (!isLoading && displayCategories.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Explore Categories</Text>

      {isLoading && displayCategories.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={theme.colors.purple} />
        </View>
      ) : (
        <View style={styles.grid}>
          {displayCategories.map((cat) => {
            const IconComp = cat.Icon;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.card, { backgroundColor: cat.bgColor }]}
                activeOpacity={0.8}
                onPress={() => onSelectCategory && onSelectCategory(cat)}
              >
                <View style={styles.iconWrapper}>
                  <IconComp width={36} height={36} />
                </View>
                <Text style={styles.label} numberOfLines={1}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.black,
    marginBottom: 14,
  },
  loadingContainer: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
    marginBottom: 8,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrapper: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: {
    fontFamily: theme.fonts.semibold,
    fontSize: 11,
    color: theme.colors.black,
    textAlign: 'center',
  },
});
