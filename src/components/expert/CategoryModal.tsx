import React, { useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { CategoryOption } from '../../types';
import { CategoryTile } from './CategoryTile';
import { AppModal, AppButton } from '../common';
import { useExpertCategoriesQuery } from '../../hooks/queries/useExpertQueries';
import { getCategoryVisual } from '../../assets/icons';
import { theme } from '../../config/theme';

interface CategoryModalProps {
  visible: boolean;
  selectedCategoryId?: string;
  categories?: any[];
  onClose: () => void;
  onSelectCategory: (category: CategoryOption) => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  visible,
  selectedCategoryId,
  categories,
  onClose,
  onSelectCategory,
}) => {
  const [selectedId, setSelectedId] = useState<string | undefined>(selectedCategoryId);
  const [isLoading, setIsLoading] = useState(false);

  const categoriesQuery = useExpertCategoriesQuery(visible);

  const dynamicCategories = useMemo<CategoryOption[]>(() => {
    const rawList =
      Array.isArray(categories) && categories.length > 0
        ? categories
        : categoriesQuery.data?.data || [];

    return rawList.map((item: any, idx: number) => {
      const id = String(item.id || item._id || item.name || item.label || idx);
      const name = String(item.name || item.label || '');
      const label = String(item.label || item.name || name);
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
  }, [categories, categoriesQuery.data?.data]);

  const handleContinue = () => {
    if (isLoading || dynamicCategories.length === 0) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const chosen =
        dynamicCategories.find((c) => c.id === selectedId || c.name === selectedId || c.label === selectedId) ||
        dynamicCategories[0];
      if (chosen) {
        onSelectCategory(chosen);
      }
      onClose();
    }, 200);
  };

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Category"
      footer={
        <AppButton
          title="Continue"
          onPress={handleContinue}
          isLoading={isLoading}
          loadingText="Applying..."
          size="large"
          disabled={dynamicCategories.length === 0}
        />
      }
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.gridContent}
      >
        {categoriesQuery.isLoading && dynamicCategories.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={theme.colors.purple} />
          </View>
        ) : (
          <View style={styles.grid}>
            {dynamicCategories.map((cat) => (
              <CategoryTile
                key={cat.id}
                category={cat}
                isSelected={selectedId === cat.id || selectedId === cat.name || selectedId === cat.label}
                onPress={(selectedCat) => setSelectedId(selectedCat.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </AppModal>
  );
};

const styles = StyleSheet.create({
  gridContent: {
    paddingBottom: 12,
  },
  loadingContainer: {
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
