import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import Slider from '@react-native-community/slider';
import SearchIconSvg from '../../assets/icons/searchIcon.svg';
import { theme } from '../../config/theme';
import { ExpertSortOption, FilterTab, FilterCriteria } from '../../types';
import { AppModal } from '../common';
import {
  useExpertCategoriesQuery,
  useExpertFiltersQuery,
} from '../../hooks/queries/useExpertQueries';

interface FilterSortingModalProps {
  visible: boolean;
  onClose: () => void;
  onApplyFilters?: (filters: FilterCriteria | null) => void;
  isWelzaa?: boolean;
  initialFilters?: FilterCriteria | null;
}

export const FilterSortingModal: React.FC<FilterSortingModalProps> = ({
  visible,
  onClose,
  onApplyFilters,
  isWelzaa = false,
  initialFilters = null,
}) => {
  const filtersQuery = useExpertFiltersQuery(visible);
  const apiFilters = filtersQuery.data?.data;
  const categoriesQuery = useExpertCategoriesQuery(visible);

  const [activeTab, setActiveTab] = useState<FilterTab>('category');

  const availableTabs: { id: FilterTab; label: string }[] = [
    { id: 'category', label: 'Category' },
    { id: 'subcategory', label: 'Subcategory' },
    { id: 'mode', label: 'Consultation Mode' },
    { id: 'price', label: 'Price Range' },
    { id: 'timeOfDay', label: 'Availability Time' },
    { id: 'rating', label: 'Rating' },
    { id: 'language', label: 'Language' },
  ];

  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | undefined>(undefined);
  const [consultationMode, setConsultationMode] = useState<'Online' | 'Offline' | 'Both'>('Both');
  const [durationValue, setDurationValue] = useState<number>(15);
  const [priceMin, setPriceMin] = useState<number | null>(null);
  const [priceValue, setPriceValue] = useState<number | null>(null);
  const [timeOfDay, setTimeOfDay] = useState<'any' | 'morning' | 'afternoon' | 'evening'>('any');
  const [ratingValue, setRatingValue] = useState<number>(0);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [sortValue, setSortValue] = useState<ExpertSortOption>('rating');

  const [categorySearch, setCategorySearch] = useState<string>('');
  const [subCategorySearch, setSubCategorySearch] = useState<string>('');
  const [languageSearch, setLanguageSearch] = useState<string>('');

  const apiCategories = useMemo(() => {
    if (apiFilters?.categories && apiFilters.categories.length > 0) {
      return apiFilters.categories;
    }
    return categoriesQuery.data?.data || [];
  }, [apiFilters?.categories, categoriesQuery.data?.data]);

  const apiLanguages = apiFilters?.languages || [];
  const apiRatings = [5, 4.5, 4, 3.5, 0];
  const apiModes = useMemo(() => {
    const raw = apiFilters?.modes || [];
    if (raw.length === 0) return [];
    const labels: ('Online' | 'Offline' | 'Both')[] = raw.map((m) =>
      m.toLowerCase() === 'offline' ? 'Offline' : 'Online',
    );
    return [...labels, 'Both'] as const;
  }, [apiFilters?.modes]);

  const priceRange = useMemo(() => {
    const p = apiFilters?.price;
    if (!p) {
      return durationValue === 45
        ? { min: 0, max: 3000 }
        : { min: 0, max: 1500 };
    }
    if (durationValue === 45) {
      return {
        min: Number(p.min45 ?? 0),
        max: Math.max(Number(p.max45 ?? 1500), Number(p.min45 ?? 0) + 100),
      };
    }
    return {
      min: Number(p.min15 ?? 0),
      max: Math.max(Number(p.max15 ?? 500), Number(p.min15 ?? 0) + 100),
    };
  }, [apiFilters?.price, durationValue]);

  React.useEffect(() => {
    if (visible) {
      setActiveTab(isWelzaa ? 'price' : 'category');
      setSelectedCategory(initialFilters?.category);
      setSelectedSubCategory(initialFilters?.subCategory);
      setConsultationMode(initialFilters?.mode || 'Both');
      setDurationValue(initialFilters?.duration || 15);
      setPriceValue(
        initialFilters?.priceMax !== undefined && initialFilters?.priceMax !== null
          ? initialFilters.priceMax
          : null,
      );
      setRatingValue(initialFilters?.ratingMin ?? 0);
      setSelectedLanguages(initialFilters?.languages || []);
      setSortValue(initialFilters?.sort || 'rating');
      setCategorySearch('');
      setSubCategorySearch('');
      setLanguageSearch('');
    }
  }, [visible, initialFilters, isWelzaa]);

  const filteredCategories = useMemo(() => {
    if (!categorySearch.trim()) return apiCategories;
    const q = categorySearch.toLowerCase().trim();
    return apiCategories.filter((c) => {
      const label = c.label || c.name || '';
      return label.toLowerCase().includes(q);
    });
  }, [apiCategories, categorySearch]);

  const activeCategoryForSubs = useMemo(() => {
    if (!selectedCategory) return null;
    return apiCategories.find(
      (c) =>
        (c.label || c.name || '').toLowerCase() === selectedCategory.toLowerCase(),
    );
  }, [apiCategories, selectedCategory]);

  const allAvailableSubCategories = useMemo(() => {
    if (activeCategoryForSubs) {
      const rawSubs = activeCategoryForSubs.subCategories || [];
      return rawSubs
        .map((s: any) => (typeof s === 'string' ? s : s?.label || s?.name || ''))
        .filter(Boolean);
    }
    const set = new Set<string>();
    apiCategories.forEach((cat) => {
      (cat.subCategories || []).forEach((s: any) => {
        const label = typeof s === 'string' ? s : s?.label || s?.name || '';
        if (label) set.add(label);
      });
    });
    return Array.from(set);
  }, [activeCategoryForSubs, apiCategories]);

  const filteredSubCategories = useMemo(() => {
    if (!subCategorySearch.trim()) return allAvailableSubCategories;
    const q = subCategorySearch.toLowerCase().trim();
    return allAvailableSubCategories.filter((sub) =>
      sub.toLowerCase().includes(q),
    );
  }, [allAvailableSubCategories, subCategorySearch]);

  const filteredLanguages = apiLanguages.filter((l) =>
    l.toLowerCase().includes(languageSearch.toLowerCase().trim()),
  );

  const handleClearAll = () => {
    setSelectedCategory(undefined);
    setSelectedSubCategory(undefined);
    setConsultationMode('Both');
    setDurationValue(15);
    setPriceValue(null);
    setRatingValue(0);
    setSelectedLanguages([]);
    setSortValue('rating');
    setCategorySearch('');
    setSubCategorySearch('');
    setLanguageSearch('');
    if (onApplyFilters) {
      onApplyFilters(null);
    }
    onClose();
  };

  const handleApply = () => {
    const hasActive =
      Boolean(selectedCategory) ||
      Boolean(selectedSubCategory) ||
      consultationMode !== 'Both' ||
      durationValue !== 15 ||
      priceValue !== null ||
      priceMin !== null ||
      timeOfDay !== 'any' ||
      ratingValue > 0 ||
      selectedLanguages.length > 0 ||
      sortValue !== 'rating';

    if (onApplyFilters) {
      onApplyFilters(
        hasActive
          ? {
              category: selectedCategory,
              subCategory: selectedSubCategory,
              specializations: [],
              mode: consultationMode,
              duration: durationValue,
              priceMin: priceMin !== null ? priceMin : (priceValue !== null ? priceRange.min : undefined),
              priceMax: priceValue,
              timeOfDay,
              ratingMin: ratingValue,
              languages: selectedLanguages,
              sort: sortValue,
            }
          : null,
      );
    }
    onClose();
  };

  const toggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Filters and Sorting"
      showHandleBar={false}
      showCloseButton={true}
      maxHeight="85%"
      footer={
        <View style={styles.footerRow}>
          <TouchableOpacity
            style={styles.clearAllBtn}
            activeOpacity={0.85}
            onPress={handleClearAll}
          >
            <Text style={styles.clearAllBtnText}>Clear All</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.applyBtn}
            activeOpacity={0.85}
            onPress={handleApply}
          >
            <Text style={styles.applyBtnText}>Apply</Text>
          </TouchableOpacity>
        </View>
      }
    >
      <View style={styles.body}>
        <View style={styles.tabsCol}>
          {availableTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={`tab-${tab.id}`}
                style={[styles.tabItem, isActive && styles.tabItemActive]}
                activeOpacity={0.8}
                onPress={() => setActiveTab(tab.id)}
              >
                {isActive && <View style={styles.activeIndicator} />}
                <Text
                  style={[
                    styles.tabLabel,
                    isActive && styles.tabLabelActive,
                  ]}
                  numberOfLines={2}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.contentCol}>
          {filtersQuery.isLoading && !apiFilters ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={theme.colors.purple} />
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {activeTab === 'category' && (
                <View>
                  <Text style={styles.sectionHeader}>Category</Text>
                  <View style={styles.searchBox}>
                    <SearchIconSvg width={16} height={16} color={theme.colors.gray} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search by Categories"
                      placeholderTextColor={theme.colors.slateGray}
                      value={categorySearch}
                      onChangeText={setCategorySearch}
                    />
                  </View>
                  <View style={styles.pillsWrap}>
                    {filteredCategories.map((cat, catIdx) => {
                      const catLabel = cat.label || cat.name || '';
                      const isSelected = selectedCategory === catLabel;
                      return (
                        <TouchableOpacity
                          key={`cat-filter-${cat.id ?? catLabel ?? catIdx}`}
                          style={[
                            styles.filterPill,
                            isSelected && styles.filterPillSelected,
                          ]}
                          activeOpacity={0.8}
                          onPress={() => {
                            if (isSelected) {
                              setSelectedCategory(undefined);
                              setSelectedSubCategory(undefined);
                            } else {
                              setSelectedCategory(catLabel);
                              setSelectedSubCategory(undefined);
                            }
                          }}
                        >
                          <Text
                            style={[
                              styles.filterPillText,
                              isSelected && styles.filterPillTextSelected,
                            ]}
                          >
                            {catLabel}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {activeTab === 'subcategory' && (
                <View>
                  <Text style={styles.sectionHeader}>Subcategory</Text>
                  <View style={styles.searchBox}>
                    <SearchIconSvg width={16} height={16} color={theme.colors.gray} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search by Subcategories"
                      placeholderTextColor={theme.colors.slateGray}
                      value={subCategorySearch}
                      onChangeText={setSubCategorySearch}
                    />
                  </View>
                  {filteredSubCategories.length > 0 ? (
                    <View style={styles.pillsWrap}>
                      {filteredSubCategories.map((subLabel, subIdx) => {
                        const isSelected = selectedSubCategory === subLabel;
                        return (
                          <TouchableOpacity
                            key={`sub-filter-${subLabel || subIdx}`}
                            style={[
                              styles.filterPill,
                              isSelected && styles.filterPillSelected,
                            ]}
                            activeOpacity={0.8}
                            onPress={() => {
                              setSelectedSubCategory(isSelected ? undefined : subLabel);
                            }}
                          >
                            <Text
                              style={[
                                styles.filterPillText,
                                isSelected && styles.filterPillTextSelected,
                              ]}
                            >
                              {subLabel}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ) : (
                    <Text style={styles.emptyHelpText}>
                      {selectedCategory
                        ? 'No subcategories found for this category.'
                        : 'Select a category first to see specific subcategories.'}
                    </Text>
                  )}
                </View>
              )}

              {activeTab === 'mode' && (
                <View>
                  <Text style={styles.sectionHeader}>Consultation Mode</Text>
                  <View style={styles.pillsWrap}>
                    {apiModes.length === 0 ? (
                      <Text style={styles.emptyHelpText}>
                        No consultation modes available.
                      </Text>
                    ) : (
                      apiModes.map((mode) => {
                        const isSelected = consultationMode === mode;
                        return (
                          <TouchableOpacity
                            key={`mode-filter-${mode}`}
                            style={[
                              styles.filterPill,
                              isSelected && styles.filterPillSelected,
                            ]}
                            activeOpacity={0.8}
                            onPress={() => setConsultationMode(mode)}
                          >
                            <Text
                              style={[
                                styles.filterPillText,
                                isSelected && styles.filterPillTextSelected,
                              ]}
                            >
                              {mode}
                            </Text>
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </View>
                </View>
              )}

              {activeTab === 'price' && (
                <View style={styles.sliderContainer}>
                  <Text style={styles.sectionHeader}>
                    Price ({durationValue} mins)
                  </Text>
                  <View style={styles.sliderHeaderRow}>
                    <Text style={styles.sliderSubLabel}>₹{priceRange.min}</Text>
                    <Text style={styles.sliderActiveValue}>
                      {priceValue !== null ? `Up to ₹${priceValue}` : 'Any price'}
                    </Text>
                    <Text style={styles.sliderSubLabel}>₹{priceRange.max}</Text>
                  </View>

                  <Slider
                    style={styles.sliderTrack}
                    minimumValue={priceRange.min}
                    maximumValue={priceRange.max}
                    step={50}
                    value={priceValue ?? priceRange.max}
                    onValueChange={(val) => setPriceValue(Math.round(val))}
                    minimumTrackTintColor={theme.colors.purple}
                    maximumTrackTintColor={theme.colors.borderGray}
                    thumbTintColor={theme.colors.purple}
                  />

                  <View style={styles.quickStepRow}>
                    <TouchableOpacity
                      style={[
                        styles.stepChip,
                        priceMin === null && priceValue === null && styles.stepChipActive,
                      ]}
                      onPress={() => {
                        setPriceMin(null);
                        setPriceValue(null);
                      }}
                    >
                      <Text style={[styles.stepChipText, priceMin === null && priceValue === null && styles.stepChipTextActive]}>
                        All
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.stepChip,
                        priceMin === 0 && priceValue === 500 && styles.stepChipActive,
                      ]}
                      onPress={() => {
                        setPriceMin(0);
                        setPriceValue(500);
                      }}
                    >
                      <Text style={[styles.stepChipText, priceMin === 0 && priceValue === 500 && styles.stepChipTextActive]}>
                        Under ₹500
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.stepChip,
                        priceMin === 500 && priceValue === 1500 && styles.stepChipActive,
                      ]}
                      onPress={() => {
                        setPriceMin(500);
                        setPriceValue(1500);
                      }}
                    >
                      <Text style={[styles.stepChipText, priceMin === 500 && priceValue === 1500 && styles.stepChipTextActive]}>
                        ₹500 - ₹1.5k
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.stepChip,
                        priceMin === 1500 && priceValue === 3000 && styles.stepChipActive,
                      ]}
                      onPress={() => {
                        setPriceMin(1500);
                        setPriceValue(3000);
                      }}
                    >
                      <Text style={[styles.stepChipText, priceMin === 1500 && priceValue === 3000 && styles.stepChipTextActive]}>
                        ₹1.5k - ₹3k
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {activeTab === 'timeOfDay' && (
                <View>
                  <Text style={styles.sectionHeader}>Available Time Slot</Text>
                  <View style={styles.pillsWrap}>
                    {[
                      { id: 'any', label: 'Any Time' },
                      { id: 'morning', label: 'Morning (6 AM – 12 PM)' },
                      { id: 'afternoon', label: 'Afternoon (12 PM – 5 PM)' },
                      { id: 'evening', label: 'Evening & Night (5 PM – 11 PM)' },
                    ].map((slot) => {
                      const isSelected = timeOfDay === slot.id;
                      return (
                        <TouchableOpacity
                          key={slot.id}
                          style={[
                            styles.filterPill,
                            isSelected && styles.filterPillSelected,
                          ]}
                          activeOpacity={0.8}
                          onPress={() => setTimeOfDay(slot.id as any)}
                        >
                          <Text
                            style={[
                              styles.filterPillText,
                              isSelected && styles.filterPillTextSelected,
                            ]}
                          >
                            {slot.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {activeTab === 'rating' && (
                <View>
                  <Text style={styles.sectionHeader}>Rating</Text>
                  <View style={styles.pillsWrap}>
                    {apiRatings.map((r) => {
                      const isSelected = ratingValue === r;
                      return (
                        <TouchableOpacity
                          key={`rating-option-${r}`}
                          style={[
                            styles.filterPill,
                            isSelected && styles.filterPillSelected,
                          ]}
                          activeOpacity={0.8}
                          onPress={() => setRatingValue(r)}
                        >
                          <Text
                            style={[
                              styles.filterPillText,
                              isSelected && styles.filterPillTextSelected,
                            ]}
                          >
                            {r > 0 ? `★ ${r}.0 & above` : 'Any Rating'}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {activeTab === 'language' && (
                <View>
                  <Text style={styles.sectionHeader}>Language</Text>
                  <View style={styles.searchBox}>
                    <SearchIconSvg width={16} height={16} color={theme.colors.gray} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search Languages"
                      placeholderTextColor={theme.colors.slateGray}
                      value={languageSearch}
                      onChangeText={setLanguageSearch}
                    />
                  </View>
                  <View style={styles.pillsWrap}>
                    {filteredLanguages.length === 0 ? (
                      <Text style={styles.emptyHelpText}>
                        No languages available.
                      </Text>
                    ) : (
                      filteredLanguages.map((lang) => {
                        const isSelected = selectedLanguages.includes(lang);
                        return (
                          <TouchableOpacity
                            key={`lang-filter-${lang}`}
                            style={[
                              styles.filterPill,
                              isSelected && styles.filterPillSelected,
                            ]}
                            activeOpacity={0.8}
                            onPress={() => toggleLanguage(lang)}
                          >
                            <Text
                              style={[
                                styles.filterPillText,
                                isSelected && styles.filterPillTextSelected,
                              ]}
                            >
                              {lang}
                            </Text>
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </View>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </AppModal>
  );
};

const styles = StyleSheet.create({
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    flexDirection: 'row',
    height: 360,
    marginTop: 4,
  },
  tabsCol: {
    width: '40%',
    backgroundColor: theme.colors.bgLight,
    borderRadius: 14,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  tabItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    position: 'relative',
    justifyContent: 'center',
  },
  tabItemActive: {
    backgroundColor: theme.colors.white,
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    top: 4,
    bottom: 4,
    width: 3.5,
    backgroundColor: theme.colors.purple,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  tabLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 12.5,
    color: theme.colors.subtextSlate,
    lineHeight: 18,
  },
  tabLabelActive: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.dark,
  },
  contentCol: {
    flex: 1,
    paddingLeft: 16,
    paddingVertical: 2,
  },
  sectionHeader: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.dark,
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.lightGray,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontFamily: theme.fonts.regular,
    fontSize: 12.5,
    color: theme.colors.dark,
    paddingVertical: 0,
  },
  pillsWrap: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 10,
    paddingBottom: 16,
  },
  filterPill: {
    borderWidth: 1,
    borderColor: theme.colors.lightGray,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: theme.colors.white,
  },
  filterPillSelected: {
    borderColor: theme.colors.purple,
    backgroundColor: theme.colors.filterSelectedBg,
  },
  filterPillText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12.5,
    color: theme.colors.dark,
  },
  filterPillTextSelected: {
    color: theme.colors.purple,
    fontFamily: theme.fonts.bold,
  },
  emptyHelpText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
    marginTop: 8,
    lineHeight: 18,
  },
  sliderContainer: {
    paddingRight: 6,
  },
  sliderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sliderSubLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: theme.colors.slateGray,
  },
  sliderActiveValue: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.purple,
  },
  sliderTrack: {
    width: '100%',
    height: 40,
  },
  quickStepRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  stepChip: {
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: theme.colors.white,
  },
  stepChipActive: {
    backgroundColor: theme.colors.purple,
    borderColor: theme.colors.purple,
  },
  stepChipText: {
    fontFamily: theme.fonts.medium,
    fontSize: 10,
    color: theme.colors.dark,
  },
  stepChipTextActive: {
    color: theme.colors.white,
    fontFamily: theme.fonts.bold,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderGray,
    paddingTop: 14,
  },
  clearAllBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.borderGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearAllBtnText: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.dark,
  },
  applyBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.purple,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.white,
  },
});
