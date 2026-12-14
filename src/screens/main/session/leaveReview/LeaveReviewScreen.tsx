import React, { useState, useMemo } from 'react';
import { View, TextInput, TouchableOpacity, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppHeader, AppText } from '../../../../components/common';
import { FormContainer } from '../../../../components/layout';
import { theme } from '../../../../config/theme';
import { useSubmitReviewMutation } from '../../../../hooks';
import { showApiToast, getErrorMessage } from '../../../../utils/error';
import { styles } from './styles';

interface QuestionConfig {
  id: string;
  question: string;
  options: string[];
}

const QUESTIONS: QuestionConfig[] = [
  {
    id: 'overallExperience',
    question: '1. How was your overall experience with Welzaa?',
    options: ['Excellent', 'Good', 'Average', 'Poor'],
  },
  {
    id: 'counsellingExperience',
    question: '2. How was your counselling session experience?',
    options: ['Extremely Helpful', 'Helpful', 'Average', 'Not Helpful'],
  },
  {
    id: 'continueSessions',
    question:
      '3. Would you like to continue future sessions with the same counsellor?',
    options: ['Yes', 'Maybe', 'No'],
  },
  {
    id: 'technicalExperience',
    question:
      '4. How was your technical experience (audio/video/connectivity)?',
    options: ['Excellent', 'Good', 'Average', 'Poor'],
  },
];

export const LeaveReviewScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const session = route.params?.session;
  const expert = route.params?.expert;

  const sessionId: string =
    session?.id ||
    session?._id ||
    session?.bookingId ||
    '';

  const counsellorName =
    session?.doctorName ||
    session?.doctor?.name ||
    expert?.name ||
    expert?.displayName;

  const [answers, setAnswers] = useState<Record<string, string>>({
    overallExperience: '',
    counsellingExperience: '',
    continueSessions: '',
    technicalExperience: '',
  });

  const [suggestions, setSuggestions] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const submitReviewMutation = useSubmitReviewMutation();

  const handleSelectOption = (questionId: string, option: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleBackToBooking = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main', params: { screen: 'Session' } }],
      });
    }
  };

  const computedRating = useMemo(() => {
    const overall = answers.overallExperience;
    if (overall === 'Excellent') return 5;
    if (overall === 'Good') return 4;
    if (overall === 'Average') return 3;
    if (overall === 'Poor') return 2;

    const counseling = answers.counsellingExperience;
    if (counseling === 'Extremely Helpful') return 5;
    if (counseling === 'Helpful') return 4;
    if (counseling === 'Average') return 3;
    if (counseling === 'Not Helpful') return 2;

    return 5;
  }, [answers]);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const answeredCount = Object.values(answers).filter(Boolean).length;
    if (answeredCount === 0 && !suggestions.trim()) {
      showApiToast('info', 'Please answer at least one question before submitting.');
      return;
    }

    if (!sessionId) {
      showApiToast('error', 'Session ID not found.');
      handleBackToBooking();
      return;
    }

    setIsSubmitting(true);

    try {
      const summaryComment = [
        suggestions.trim(),
        answers.overallExperience ? `Overall: ${answers.overallExperience}` : '',
        answers.counsellingExperience ? `Counseling: ${answers.counsellingExperience}` : '',
        answers.continueSessions ? `Continue: ${answers.continueSessions}` : '',
        answers.technicalExperience ? `Tech: ${answers.technicalExperience}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      await submitReviewMutation.mutateAsync({
        id: sessionId,
        payload: {
          rating: computedRating,
          comment: summaryComment || undefined,
        },
      });

      setIsSubmitting(false);
      showApiToast('success', 'Thank you! Your review has been submitted successfully.');

      setTimeout(() => {
        handleBackToBooking();
      }, 500);
    } catch (err: any) {
      setIsSubmitting(false);
      showApiToast('error', getErrorMessage(err, 'Failed to submit review.'));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" />

      <AppHeader
        title="Session Feedback"
        showBack={true}
        onBackPress={handleBackToBooking}
        backgroundColor={theme.colors.white}
        borderBottomWidth={1}
        borderBottomColor={theme.colors.borderLight}
      />

      <FormContainer
        style={styles.keyboardAvoid}
        contentContainerStyle={styles.scrollContent}
        scrollToEndOnKeyboard={true}
        footer={
          <View style={styles.bottomButtonContainer}>
            <TouchableOpacity
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
              activeOpacity={0.88}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ActivityIndicator size="small" color={theme.colors.white} style={{ marginRight: 8 }} />
                  <AppText style={styles.submitText}>SUBMITTING...</AppText>
                </View>
              ) : (
                <AppText style={styles.submitText}>SUBMIT FEEDBACK</AppText>
              )}
            </TouchableOpacity>
          </View>
        }
      >
        <View style={styles.bannerCard}>
          <View style={styles.bannerBadge}>
            <AppText style={styles.bannerBadgeText}>Feedback</AppText>
          </View>
          <AppText style={styles.formTitle}>
            Welzaa Counselling Feedback Form
          </AppText>
          <AppText style={styles.formSubtitle}>
            Please share your honest feedback to help us enhance your
            counselling experience.
          </AppText>
          {counsellorName ? (
            <View style={styles.counsellorPill}>
              <AppText style={styles.counsellorPillText}>
                Counsellor: {counsellorName}
              </AppText>
            </View>
          ) : null}
        </View>

        {QUESTIONS.map(q => {
          const selectedOption = answers[q.id];

          return (
            <View key={q.id} style={styles.questionCard}>
              <AppText style={styles.questionTitle}>{q.question}</AppText>

              <View style={styles.optionsList}>
                {q.options.map(option => {
                  const isSelected = selectedOption === option;

                  return (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionItem,
                        isSelected && styles.optionItemSelected,
                      ]}
                      activeOpacity={0.75}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => handleSelectOption(q.id, option)}
                    >
                      <View
                        style={[
                          styles.radioOuter,
                          isSelected && styles.radioOuterSelected,
                        ]}
                      >
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                      <AppText
                        style={[
                          styles.optionText,
                          isSelected && styles.optionTextSelected,
                        ]}
                      >
                        {option}
                      </AppText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}

        <View style={styles.questionCard}>
          <AppText style={styles.questionTitle}>
            5. What improvements would you suggest?
          </AppText>
          <TextInput
            style={styles.textArea}
            placeholder="Write your suggestions or comments here..."
            placeholderTextColor={theme.colors.slateGray}
            multiline
            numberOfLines={4}
            value={suggestions}
            onChangeText={setSuggestions}
            maxLength={500}
            textAlignVertical="top"
          />
          <AppText style={styles.charCountText}>
            {suggestions.length}/500
          </AppText>
        </View>
      </FormContainer>
    </SafeAreaView>
  );
};
