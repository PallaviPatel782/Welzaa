import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper, FormContainer } from '../../../../components/layout';
import { AppHeader, AppText, AppButton, AppModal } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import Pencil from '../../../../assets/icons/pencil.svg';
import ChevronDownIconSvg from '../../../../assets/icons/chevronDown.svg';
import CheckIconSvg from '../../../../assets/icons/checkIcon.svg';
import StarFilledIconSvg from '../../../../assets/icons/starFilledIcon.svg';
import StarEmptyIconSvg from '../../../../assets/icons/starEmptyIcon.svg';
import {
  useFeedbackCategoriesQuery,
  useSendFeedbackMutation,
} from '../../../../hooks';
import { getErrorMessage } from '../../../../utils/error';
import { styles } from './styles';

const CATEGORY_LABELS: Record<string, string> = {
  general: 'General Feedback',
  suggestion: 'Suggestion / Idea',
  bug: 'Bug Report / Technical Issue',
  expert: 'Counselor / Expert Experience',
  payment: 'Payment & Billing',
  other: 'Other',
};

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent!',
};

const formatCategoryTitle = (cat?: string): string => {
  if (!cat) return 'General Feedback';
  if (CATEGORY_LABELS[cat.toLowerCase()]) {
    return CATEGORY_LABELS[cat.toLowerCase()];
  }
  return cat.charAt(0).toUpperCase() + cat.slice(1);
};

export const SendFeedbackScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const { data: categoriesResponse } = useFeedbackCategoriesQuery();
  const sendFeedbackMutation = useSendFeedbackMutation();

  const [message, setMessage] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [category, setCategory] = useState<string>('general');

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isThankYouModalOpen, setIsThankYouModalOpen] = useState(false);
  const [messageError, setMessageError] = useState('');
  const [serverError, setServerError] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const categories = categoriesResponse?.data?.categories ?? [];

  const handleStarPress = (starIndex: number) => {
    if (rating === starIndex) {
      setRating(0);
    } else {
      setRating(starIndex);
    }
  };

  const handleSubmit = async () => {
    if (sendFeedbackMutation.isPending) return;

    setMessageError('');
    setServerError('');

    const trimmed = message.trim();
    if (!trimmed) {
      setMessageError('Please enter your feedback message.');
      return;
    }

    if (trimmed.length > 1000) {
      setMessageError('Feedback message must not exceed 1000 characters.');
      return;
    }

    try {
      await sendFeedbackMutation.mutateAsync({
        message: trimmed,
        category: category || 'general',
        ...(rating > 0 ? { rating } : {}),
      });

      setMessage('');
      setRating(0);
      setCategory('general');
      setMessageError('');
      setServerError('');

      setIsThankYouModalOpen(true);
    } catch (err: any) {
      const apiMessage = getErrorMessage(err);
      if (apiMessage) {
        setServerError(apiMessage);
      }
    }
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader title="Send Feedback" onBackPress={() => navigation.goBack()} />

      <FormContainer
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        scrollToEndOnKeyboard={true}
        footer={
          <View style={styles.buttonContainer}>
            <AppButton
              title="SUBMIT FEEDBACK"
              onPress={handleSubmit}
              isLoading={sendFeedbackMutation.isPending}
              loadingText="Submitting feedback..."
              size="large"
            />
          </View>
        }
      >
        <View style={styles.content}>
          <AppText style={styles.description}>
            Tell us what you love about the app, or what we could be doing better.
            Your feedback helps us continuously improve your experience.
          </AppText>

          {Boolean(serverError) && (
            <View style={styles.errorBanner}>
              <AppText style={styles.errorBannerText}>{serverError}</AppText>
            </View>
          )}

          <AppText style={styles.sectionLabel}>
            Feedback Category <AppText style={styles.optionalTag}>(Optional)</AppText>
          </AppText>
          <TouchableOpacity
            style={styles.categorySelector}
            activeOpacity={0.7}
            onPress={() => setIsCategoryModalOpen(true)}
          >
            <AppText style={styles.categorySelectorText}>
              {formatCategoryTitle(category)}
            </AppText>
            <ChevronDownIconSvg
              width={18}
              height={18}
              color={theme.colors.slateMuted}
            />
          </TouchableOpacity>

          <View style={styles.ratingContainer}>
            <View style={styles.ratingHeaderRow}>
              <AppText style={styles.sectionLabel}>
                Rate your Experience <AppText style={styles.optionalTag}>(Optional)</AppText>
              </AppText>
              {rating > 0 && (
                <AppText style={styles.ratingHint}>
                  {rating} Star{rating > 1 ? 's' : ''} — {RATING_LABELS[rating]}
                </AppText>
              )}
            </View>

            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((starVal) => {
                const isFilled = rating >= starVal;
                return (
                  <TouchableOpacity
                    key={`star-${starVal}`}
                    style={styles.starButton}
                    activeOpacity={0.7}
                    onPress={() => handleStarPress(starVal)}
                    hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                  >
                    {isFilled ? (
                      <StarFilledIconSvg width={32} height={32} />
                    ) : (
                      <StarEmptyIconSvg width={32} height={32} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <AppText style={styles.sectionLabel}>Your Message *</AppText>
          <View
            style={[
              styles.messageCard,
              isFocused && styles.messageCardFocused,
              Boolean(messageError) && styles.messageCardError,
            ]}
          >
            <View style={styles.inputHeaderRow}>
              <Pencil
                width={18}
                height={18}
                color={theme.colors.slateMuted}
                style={styles.inputIcon}
              />
              <AppText style={styles.optionalTag}>
                Describe your thoughts or issue in detail
              </AppText>
            </View>

            <TextInput
              style={styles.textInput}
              placeholder="Write your feedback here..."
              placeholderTextColor={theme.colors.gray}
              value={message}
              onChangeText={(text) => {
                setMessage(text);
                if (messageError) setMessageError('');
                if (serverError) setServerError('');
              }}
              multiline
              maxLength={1000}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />

            <View style={styles.messageFooterRow}>
              {messageError ? (
                <AppText style={styles.inputErrorText}>{messageError}</AppText>
              ) : (
                <View />
              )}
              <AppText style={styles.charCountText}>
                {message.length} / 1000
              </AppText>
            </View>
          </View>
        </View>
      </FormContainer>

      <AppModal
        visible={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title="Select Feedback Category"
      >

        <View>
          {categories.length === 0 ? (
            <AppText style={styles.description}>
              No categories available right now.
            </AppText>
          ) : (
            categories.map((item) => {
              const isSelected = category.toLowerCase() === item.toLowerCase();
              return (
                <TouchableOpacity
                  key={item}
                  style={styles.modalOptionItem}
                  activeOpacity={0.7}
                  onPress={() => {
                    setCategory(item);
                    setIsCategoryModalOpen(false);
                  }}
                >
                  <AppText
                    style={[
                      styles.modalOptionText,
                      isSelected && styles.modalOptionSelectedText,
                    ]}
                  >
                    {formatCategoryTitle(item)}
                  </AppText>
                  {isSelected && (
                    <CheckIconSvg
                      width={18}
                      height={18}
                      color={theme.colors.purple}
                    />
                  )}
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </AppModal>

      <AppModal
        visible={isThankYouModalOpen}
        onClose={() => {
          setIsThankYouModalOpen(false);
          navigation.goBack();
        }}
        showCloseButton={true}
        title=""
      >
        <View style={styles.thankYouBody}>
          <View style={styles.thankYouIconContainer}>
            <CheckIconSvg width={30} height={30} color={theme.colors.emerald} />
          </View>

          <AppText style={styles.thankYouTitle}>
            Thank you for your feedback!
          </AppText>

          <AppText style={styles.thankYouSubtitle}>
            Your feedback has been submitted successfully. We appreciate your thoughts and use them to make Welzaa better every day.
          </AppText>

          <AppButton
            title="Done"
            onPress={() => {
              setIsThankYouModalOpen(false);
              navigation.goBack();
            }}
            variant="primary"
            size="large"
            style={styles.thankYouDoneButton}
          />
        </View>
      </AppModal>
    </ScreenWrapper>
  );
};
