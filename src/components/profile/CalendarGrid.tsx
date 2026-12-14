import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { AppText } from '../common';
import { theme } from '../../config/theme';
import ChevronLeftSvg from '../../assets/icons/chevronLeft.svg';
import ChevronRightSvg from '../../assets/icons/chevronRight.svg';

export interface CalendarGridProps {
  currentDate?: Date;
  monthName?: string;
  selectedStartDate?: string;
  selectedEndDate?: string;
  selectedRangeStart?: number;
  selectedRangeEnd?: number;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  onSelectDate?: (dateStr: string) => void;
  onSelectDay?: (day: number) => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const padZero = (n: number) => String(n).padStart(2, '0');

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  currentDate = new Date(),
  monthName,
  selectedStartDate,
  selectedEndDate,
  selectedRangeStart,
  selectedRangeEnd,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onSelectDay,
}) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const displayMonthTitle =
    monthName ||
    currentDate.toLocaleString('en-US', {
      month: 'long',
      year: 'numeric',
    });

  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();

  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const prevMonthDays: number[] = [];
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    prevMonthDays.push(daysInPrevMonth - i);
  }

  const currentMonthDays = Array.from(
    { length: daysInCurrentMonth },
    (_, i) => i + 1,
  );

  const totalCells = prevMonthDays.length + currentMonthDays.length;
  const trailingDaysCount = (7 - (totalCells % 7)) % 7;
  const nextMonthDays = Array.from(
    { length: trailingDaysCount },
    (_, i) => i + 1,
  );

  return (
    <View style={styles.container}>
      <View style={styles.monthHeader}>
        <AppText style={styles.monthTitle}>{displayMonthTitle}</AppText>
        <View style={styles.navRow}>
          <TouchableOpacity
            style={styles.navBtn}
            activeOpacity={0.7}
            onPress={onPrevMonth}
          >
            <ChevronLeftSvg width={14} height={14} color={theme.colors.dark} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navBtn}
            activeOpacity={0.7}
            onPress={onNextMonth}
          >
            <ChevronRightSvg width={14} height={14} color={theme.colors.dark} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.weekdaysRow}>
        {WEEKDAYS.map((day, idx) => (
          <AppText key={idx} style={styles.weekdayText}>
            {day}
          </AppText>
        ))}
      </View>

      <View style={styles.datesGrid}>
        {prevMonthDays.map((prevDay, idx) => (
          <View key={`prev-${idx}`} style={styles.fadedCell}>
            <AppText style={styles.fadedDate}>{prevDay}</AppText>
          </View>
        ))}

        {currentMonthDays.map(dayNum => {
          const dateStr = `${year}-${padZero(month + 1)}-${padZero(dayNum)}`;

          const isStart = Boolean(
            (selectedStartDate && dateStr === selectedStartDate) ||
              (selectedRangeStart !== undefined &&
                dayNum === selectedRangeStart),
          );

          const isEnd = Boolean(
            (selectedEndDate && dateStr === selectedEndDate) ||
              (selectedRangeEnd !== undefined && dayNum === selectedRangeEnd),
          );

          const isSingle = isStart && isEnd;

          const inRange = Boolean(
            (selectedStartDate &&
              selectedEndDate &&
              dateStr >= selectedStartDate &&
              dateStr <= selectedEndDate) ||
              (selectedRangeStart !== undefined &&
                selectedRangeEnd !== undefined &&
                dayNum >= selectedRangeStart &&
                dayNum <= selectedRangeEnd),
          );

          return (
            <TouchableOpacity
              key={dateStr}
              style={[
                styles.dateCell,
                inRange && styles.inRangeCell,
                isStart && styles.startRangeCell,
                isEnd && styles.endRangeCell,
                isSingle && styles.singleDayCell,
              ]}
              activeOpacity={0.7}
              onPress={() => {
                onSelectDate?.(dateStr);
                onSelectDay?.(dayNum);
              }}
            >
              <AppText
                style={[
                  styles.dateText,
                  inRange && styles.inRangeDateText,
                  (isStart || isEnd) && styles.startEndDateText,
                ]}
              >
                {dayNum}
              </AppText>
            </TouchableOpacity>
          );
        })}

        {nextMonthDays.map((nextDay, idx) => (
          <View key={`next-${idx}`} style={styles.fadedCell}>
            <AppText style={styles.fadedDate}>{nextDay}</AppText>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.dark,
  },
  navRow: {
    flexDirection: 'row',
    gap: 8,
  },
  navBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.bgLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  weekdayText: {
    width: 36,
    textAlign: 'center',
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.gray,
  },
  datesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 10,
  },
  fadedCell: {
    width: '14.28%',
    alignItems: 'center',
    paddingVertical: 6,
  },
  fadedDate: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.lightGray,
  },
  dateCell: {
    width: '14.28%',
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 6,
  },
  inRangeCell: {
    backgroundColor: theme.colors.greenBg,
  },
  startRangeCell: {
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  endRangeCell: {
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  singleDayCell: {
    borderRadius: 16,
  },
  dateText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 13.5,
    color: theme.colors.dark,
  },
  inRangeDateText: {
    color: theme.colors.greenIcon,
  },
  startEndDateText: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.darkEmerald,
  },
});
