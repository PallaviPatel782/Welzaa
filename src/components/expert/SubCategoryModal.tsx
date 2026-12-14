import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../config/theme';
import { CategoryOption } from '../../types';
import { getCategoryVisual } from '../../assets/icons';
import ModalWaveHeaderSvg from '../../assets/illustrations/modalWaveHeader.svg';

interface SubCategoryModalProps {
  visible: boolean;
  category: CategoryOption | null;
  onClose: () => void;
  onSelectSubCategory: (category: CategoryOption, subCategory?: string) => void;
}

export const SubCategoryModal: React.FC<SubCategoryModalProps> = ({
  visible,
  category,
  onClose,
  onSelectSubCategory,
}) => {
  const insets = useSafeAreaInsets();
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | undefined>(undefined);

  const subCategoryLabels: string[] = useMemo(() => {
    const rawSubs = category?.subCategories || [];
    return rawSubs
      .map((sub: any) => (typeof sub === 'string' ? sub : sub?.label || sub?.name || ''))
      .filter((label: string) => Boolean(label && label.trim()));
  }, [category?.subCategories]);

  useEffect(() => {
    if (visible && subCategoryLabels.length > 0) {
      setSelectedSubCategory(subCategoryLabels[0]);
    }
  }, [visible, subCategoryLabels]);

  const categoryTitle = category?.name || category?.label || 'Counseling';
  const visual = useMemo(() => {
    return getCategoryVisual(categoryTitle);
  }, [categoryTitle]);
  const IconComponent = category?.IconComp || visual.IconComp;

  const handleContinue = () => {
    if (category) {
      onSelectSubCategory(category, selectedSubCategory);
    }
    onClose();
  };

  const isModalVisible = Boolean(visible && category);

  const bottomPadding = Math.max(
    insets.bottom + (Platform.OS === 'android' ? 18 : 12),
    Platform.OS === 'android' ? 28 : 20,
  );

  return (
    <Modal
      visible={isModalVisible}
      transparent
      statusBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheetCard} onPress={(e) => e.stopPropagation()}>
          <View style={styles.topHeader}>
            <ModalWaveHeaderSvg
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              style={StyleSheet.absoluteFill}
            />

            {IconComponent ? (
              <View style={styles.iconWrapper}>
                <IconComponent width={52} height={52} />
              </View>
            ) : null}
            <Text style={styles.categoryTitle}>{categoryTitle}</Text>
          </View>

          <View style={styles.questionSection}>
            <Text style={styles.mainQuestion}>
              What would you like support with today?
            </Text>
            <Text style={styles.subQuestionLabel}>Select a type</Text>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.pillsContainer}
            style={styles.pillsScrollView}
            bounces={false}
          >
            {subCategoryLabels.map((subLabel, idx) => {
              const isSelected = selectedSubCategory === subLabel;
              return (
                <TouchableOpacity
                  key={`sub-choice-${subLabel || idx}`}
                  style={[
                    styles.subPill,
                    isSelected && styles.subPillSelected,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setSelectedSubCategory(subLabel)}
                >
                  <Text
                    style={[
                      styles.subPillText,
                      isSelected && styles.subPillTextSelected,
                    ]}
                  >
                    {subLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={[styles.footerContainer, { paddingBottom: bottomPadding }]}>
            <TouchableOpacity
              style={styles.continueBtn}
              activeOpacity={0.88}
              onPress={handleContinue}
            >
              <Text style={styles.continueBtnText}>CONTINUE</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlayDark,
    justifyContent: 'flex-end',
  },
  sheetCard: {
    width: '100%',
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    maxHeight: '88%',
    elevation: 16,
    shadowColor: theme.colors.dark,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
  },
  topHeader: {
    width: '100%',
    height: 130,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 16,
    position: 'relative',
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  categoryTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: theme.colors.black,
    textAlign: 'center',
  },
  questionSection: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 10,
  },
  mainQuestion: {
    fontFamily: theme.fonts.bold,
    fontSize: 15.5,
    color: theme.colors.dark,
    lineHeight: 22,
  },
  subQuestionLabel: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.slateGray,
    marginTop: 4,
  },
  pillsScrollView: {
    maxHeight: 280,
    paddingHorizontal: 22,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 14,
  },
  subPill: {
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: theme.colors.white,
  },
  subPillSelected: {
    backgroundColor: theme.colors.purple,
    borderColor: theme.colors.purple,
  },
  subPillText: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.darkText,
  },
  subPillTextSelected: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.white,
  },
  footerContainer: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 6,
  },
  continueBtn: {
    backgroundColor: theme.colors.purple,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    shadowColor: theme.colors.purple,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  continueBtnText: {
    fontFamily: theme.fonts.bold,
    fontSize: 14.5,
    color: theme.colors.white,
    letterSpacing: 0.8,
  },
});
