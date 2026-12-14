import React, { useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import {
  AppHeader,
  AppText,
  AppFastImage,
} from '../../../../components/common';
import { theme } from '../../../../config/theme';
import {
  TodayMoodCard,
  MoodFilterDropdown,
  FilterOption,
  CalendarGrid,
  SelectedRangeCard,
} from '../../../../components/profile';
import NoteIconSvg from '../../../../assets/icons/note.svg';
import {
  getMoodGif,
  getMoodColor,
  getMoodEmoji,
} from '../../../../assets/moodtype';
import {
  useTodayMoodQuery,
  useMoodHistoryQuery,
} from '../../../../hooks/queries/useMoodQueries';
import { MoodHistoryParams } from '../../../../types/api/moodTypes';
import { styles } from './styles';

const padZero = (n: number) => String(n).padStart(2, '0');

const formatDateToYMD = (d: Date) => {
  return `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(
    d.getDate(),
  )}`;
};

const parseLocalDate = (dateStr?: string): Date | null => {
  if (!dateStr) return null;
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      return new Date(y, m, d);
    }
  }
  const fallback = new Date(dateStr);
  return isNaN(fallback.getTime()) ? null : fallback;
};

const formatDisplayDate = (dateStr?: string) => {
  if (!dateStr) return '';
  try {
    const d = parseLocalDate(dateStr);
    if (!d) return dateStr;
    const day = d.getDate();
    const month = d.toLocaleString('en-US', { month: 'short' });
    const year = d.getFullYear();
    const nth = (n: number) => {
      if (n > 3 && n < 21) return 'th';
      switch (n % 10) {
        case 1:
          return 'st';
        case 2:
          return 'nd';
        case 3:
          return 'rd';
        default:
          return 'th';
      }
    };
    return `${day}${nth(day)} ${month} ${year}`;
  } catch {
    return dateStr;
  }
};

export const MoodHistoryScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [selectedFilter, setSelectedFilter] =
    useState<FilterOption>('This Month');
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());
  const [customRange, setCustomRange] = useState<{
    from?: string;
    to?: string;
  }>({});
  const [isSelectingEnd, setIsSelectingEnd] = useState<boolean>(false);

  const queryParams = useMemo<MoodHistoryParams>(() => {
    switch (selectedFilter) {
      case 'This Month':
        return { range: 'this_month' };
      case 'Last Month':
        return { range: 'last_month' };
      case 'Last 7 days':
        return { range: 'last_7_days' };
      case 'Last 30 days':
        return { range: 'last_30_days' };
      case 'Date Range':
        if (customRange.from && customRange.to) {
          return {
            range: 'custom',
            from: customRange.from,
            to: customRange.to,
          };
        }
        if (customRange.from) {
          return {
            range: 'custom',
            from: customRange.from,
            to: customRange.from,
          };
        }
        return { range: 'this_month' };
      default:
        return { range: 'this_month' };
    }
  }, [selectedFilter, customRange]);

  const todayQuery = useTodayMoodQuery();
  const historyQuery = useMoodHistoryQuery(queryParams);

  const todayData = todayQuery.data?.data;
  const historyData = historyQuery.data?.data;

  const todayMood = todayData?.mood || historyData?.today?.mood;
  const todayReason = todayData?.reason || historyData?.today?.reason;

  const summary = historyData?.summary;
  const entries = useMemo(
    () => historyData?.entries || [],
    [historyData?.entries],
  );
  const apiRange = historyData?.range;

  const mostFrequentMood =
    summary && summary.total > 0 && summary.mostFrequent
      ? summary.mostFrequent
      : entries.length > 0
      ? entries[0].mood
      : undefined;

  const displayRangeText = useMemo(() => {
    if (selectedFilter === 'Date Range' && customRange.from && customRange.to) {
      if (customRange.from === customRange.to) {
        return formatDisplayDate(customRange.from);
      }
      return `${formatDisplayDate(customRange.from)} - ${formatDisplayDate(
        customRange.to,
      )}`;
    }
    if (apiRange?.from && apiRange?.to) {
      if (apiRange.from === apiRange.to) {
        return formatDisplayDate(apiRange.from);
      }
      return `${formatDisplayDate(apiRange.from)} - ${formatDisplayDate(
        apiRange.to,
      )}`;
    }
    return selectedFilter;
  }, [
    apiRange?.from,
    apiRange?.to,
    selectedFilter,
    customRange.from,
    customRange.to,
  ]);

  const handleSelectFilter = (filter: FilterOption) => {
    setSelectedFilter(filter);

    if (filter === 'Date Range') {
      setShowCalendar(true);
      if (apiRange?.from && apiRange?.to) {
        setCustomRange({ from: apiRange.from, to: apiRange.to });
      } else {
        const todayStr = formatDateToYMD(new Date());
        setCustomRange({ from: todayStr, to: todayStr });
      }
      setIsSelectingEnd(false);
    } else {
      setShowCalendar(false);
      setCustomRange({});
      setIsSelectingEnd(false);
    }
  };

  const handlePrevMonth = () => {
    setCalendarDate(
      prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  };

  const handleNextMonth = () => {
    setCalendarDate(
      prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  };

  const handleSelectDate = (dateStr: string) => {
    if (!isSelectingEnd || !customRange.from) {
      setCustomRange({ from: dateStr, to: dateStr });
      setIsSelectingEnd(true);
    } else {
      if (dateStr >= customRange.from) {
        setCustomRange({ from: customRange.from, to: dateStr });
        setIsSelectingEnd(false);
      } else {
        setCustomRange({ from: dateStr, to: dateStr });
        setIsSelectingEnd(true);
      }
    }
  };

  const onRefresh = () => {
    todayQuery.refetch();
    historyQuery.refetch();
  };

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => {
      const dateA = new Date(a.date || a.updatedAt || 0).getTime();
      const dateB = new Date(b.date || b.updatedAt || 0).getTime();
      return dateB - dateA;
    });
  }, [entries]);

  const summarySubtitle = summary
    ? `Total: ${summary.total} check-in${summary.total === 1 ? '' : 's'}`
    : undefined;

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader title="Mood History" onBackPress={() => navigation.goBack()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={todayQuery.isRefetching || historyQuery.isRefetching}
            onRefresh={onRefresh}
            colors={[theme.colors.purple]}
          />
        }
      >
        <TodayMoodCard
          moodName={todayMood}
          reason={todayReason}
          feelings={todayData?.feelings || historyData?.today?.feelings}
          customFeeling={
            todayData?.customFeeling || historyData?.today?.customFeeling
          }
          note={todayData?.note || historyData?.today?.note}
        />

        <View style={styles.sectionHeaderRow}>
          <View style={styles.leftHeader}>
            <NoteIconSvg width={18} height={18} color={theme.colors.dark} />
            <AppText style={styles.sectionTitle}>Mood Trend</AppText>
          </View>
          <MoodFilterDropdown
            selectedFilter={selectedFilter}
            onSelectFilter={handleSelectFilter}
          />
        </View>

        {showCalendar && (
          <CalendarGrid
            currentDate={calendarDate}
            selectedStartDate={customRange.from}
            selectedEndDate={customRange.to}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onSelectDate={handleSelectDate}
          />
        )}

        <SelectedRangeCard
          moodName={
            entries.length > 0 ? mostFrequentMood || undefined : undefined
          }
          dateRange={displayRangeText}
          subtitle={summarySubtitle}
        />

        {summary?.counts && Object.keys(summary.counts).length > 0 && (
          <View style={styles.distributionSection}>
            <AppText style={styles.distributionTitle}>
              Mood Distribution
            </AppText>
            <View style={styles.distributionGrid}>
              {Object.entries(summary.counts).map(([mKey, count]) => {
                const colors = getMoodColor(mKey);
                const emoji = getMoodEmoji(mKey);
                return (
                  <View
                    key={mKey}
                    style={[
                      styles.distributionBadge,
                      {
                        backgroundColor: colors.bg,
                        borderColor: colors.border,
                        opacity: count > 0 ? 1 : 0.45,
                      },
                    ]}
                  >
                    <AppText style={styles.distributionEmoji}>{emoji}</AppText>
                    <AppText
                      style={[
                        styles.distributionMoodText,
                        { color: colors.text },
                      ]}
                    >
                      {mKey.charAt(0).toUpperCase() + mKey.slice(1)}
                    </AppText>
                    <View style={styles.distributionCountBadge}>
                      <AppText
                        style={[
                          styles.distributionCountText,
                          { color: colors.text },
                        ]}
                      >
                        {count}
                      </AppText>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {historyQuery.isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={theme.colors.purple} />
          </View>
        )}

        <View style={styles.entriesSection}>
          <AppText style={styles.entriesTitle}>
            Logged Entries ({entries.length})
          </AppText>
          {entries.length === 0 ? (
            <View style={styles.emptyState}>
              <AppText style={styles.emptyStateText}>
                No entries found for this period.
              </AppText>
            </View>
          ) : (
            sortedEntries.map(entry => (
              <View
                key={entry.id || `${entry.date}-${entry.updatedAt}`}
                style={styles.entryCard}
              >
                <View style={styles.entryHeader}>
                  <View style={styles.entryMoodRow}>
                    <AppFastImage
                      source={getMoodGif(entry.mood)}
                      style={styles.entryGif}
                    />
                    <AppText style={styles.entryMoodText}>
                      {entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1)}
                    </AppText>
                  </View>
                  <AppText style={styles.entryDate}>
                    {formatDisplayDate(entry.date)}
                  </AppText>
                </View>

                {(Boolean(entry.feelings?.length) ||
                  Boolean(entry.customFeeling)) && (
                  <View style={styles.entryFeelingsRow}>
                    {entry.feelings?.map((f, fIdx) => (
                      <View
                        key={`${f}-${fIdx}`}
                        style={styles.entryFeelingChip}
                      >
                        <AppText style={styles.entryFeelingChipText}>
                          {f}
                        </AppText>
                      </View>
                    ))}
                    {entry.customFeeling ? (
                      <View style={styles.entryCustomFeelingChip}>
                        <AppText style={styles.entryCustomFeelingText}>
                          "{entry.customFeeling}"
                        </AppText>
                      </View>
                    ) : null}
                  </View>
                )}

                {entry.reason ? (
                  <View style={styles.entryReasonBadge}>
                    <AppText style={styles.entryReasonText}>
                      {entry.reason}
                    </AppText>
                  </View>
                ) : null}
                {entry.note ? (
                  <AppText style={styles.entryNoteText}>"{entry.note}"</AppText>
                ) : null}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};
