import { Linking, NativeModules, PermissionsAndroid, Platform } from 'react-native';
import * as AddCalendarEvent from 'react-native-add-calendar-event';
import { showApiToast } from './error';

export interface CalendarSessionInput {
  title?: string;
  expertName?: string;
  category?: string;
  date?: string;
  startTime?: string;
  scheduledAt?: string;
  dateTime?: string;
  durationMinutes?: number;
  mode?: string;
  bookingId?: string;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

const parseTimeParts = (rawTime?: string): { hours: number; minutes: number } | null => {
  if (!rawTime) return null;
  const cleaned = rawTime.trim();
  const amPmMatch = cleaned.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (amPmMatch) {
    let hours = parseInt(amPmMatch[1], 10);
    const minutes = parseInt(amPmMatch[2], 10);
    const meridiem = amPmMatch[3].toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    return { hours, minutes };
  }
  const match24 = cleaned.match(/(\d{1,2}):(\d{2})/);
  if (match24) {
    return {
      hours: parseInt(match24[1], 10),
      minutes: parseInt(match24[2], 10),
    };
  }
  return null;
};

const parseSessionStartDate = (input: CalendarSessionInput): Date => {
  if (input.scheduledAt) {
    const parsedScheduled = new Date(input.scheduledAt);
    if (!isNaN(parsedScheduled.getTime())) {
      return parsedScheduled;
    }
  }

  const rawDateStr = input.date || input.dateTime || '';
  const isoDateMatch = rawDateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDateMatch) {
    const year = parseInt(isoDateMatch[1], 10);
    const month = parseInt(isoDateMatch[2], 10) - 1;
    const day = parseInt(isoDateMatch[3], 10);
    const timeParts = parseTimeParts(input.startTime || rawDateStr);
    return new Date(year, month, day, timeParts?.hours ?? 9, timeParts?.minutes ?? 0, 0, 0);
  }

  const namedDateMatch = rawDateStr.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/);
  if (namedDateMatch) {
    const day = parseInt(namedDateMatch[1], 10);
    const monthIdx = MONTH_MAP[namedDateMatch[2].toLowerCase()] ?? 0;
    const year = parseInt(namedDateMatch[3], 10);
    const timeParts = parseTimeParts(input.startTime || rawDateStr);
    return new Date(year, monthIdx, day, timeParts?.hours ?? 9, timeParts?.minutes ?? 0, 0, 0);
  }

  if (rawDateStr) {
    const fallbackParsed = new Date(rawDateStr);
    if (!isNaN(fallbackParsed.getTime())) {
      const timeParts = parseTimeParts(input.startTime);
      if (timeParts) {
        fallbackParsed.setHours(timeParts.hours, timeParts.minutes, 0, 0);
      }
      return fallbackParsed;
    }
  }

  return new Date();
};

const toGoogleCalendarTimestamp = (d: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
};

const ensureAndroidCalendarPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return true;
  try {
    const readGranted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.READ_CALENDAR,
    );
    const writeGranted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.WRITE_CALENDAR,
    );
    if (readGranted && writeGranted) return true;

    const result = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.READ_CALENDAR,
      PermissionsAndroid.PERMISSIONS.WRITE_CALENDAR,
    ]);
    return (
      result[PermissionsAndroid.PERMISSIONS.READ_CALENDAR] ===
        PermissionsAndroid.RESULTS.GRANTED &&
      result[PermissionsAndroid.PERMISSIONS.WRITE_CALENDAR] ===
        PermissionsAndroid.RESULTS.GRANTED
    );
  } catch {
    return false;
  }
};

export const addSessionToCalendar = async (input: CalendarSessionInput): Promise<void> => {
  const startDate = parseSessionStartDate(input);
  const durationMins = Number(input.durationMinutes) > 0 ? Number(input.durationMinutes) : 15;
  const endDate = new Date(startDate.getTime() + durationMins * 60 * 1000);

  const expertName = input.expertName?.trim() || 'Welzaa Expert';
  const title = input.title || `Welzaa Session with ${expertName}`;
  const detailLines = [
    input.category ? `Category: ${input.category}` : null,
    input.mode ? `Mode: ${input.mode}` : null,
    `Duration: ${durationMins} minutes`,
    input.bookingId ? `Booking ID: ${input.bookingId}` : null,
    'Open the Welzaa app to join your consultation.',
  ].filter(Boolean);
  const description = detailLines.join('\n');
  const location = input.mode?.toLowerCase().includes('offline')
    ? 'Offline Clinic Visit'
    : 'Welzaa App (Online Consultation)';

  if (NativeModules.AddCalendarEvent?.presentEventCreatingDialog) {
    const hasPermission = await ensureAndroidCalendarPermission();
    if (hasPermission) {
      try {
        const result = await AddCalendarEvent.presentEventCreatingDialog({
          title,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          location,
          notes: description,
        });
        if (result?.action === 'SAVED') {
          showApiToast('success', 'Session added to your calendar.');
        }
        return;
      } catch {
      }
    }
  }

  const datesParam = `${toGoogleCalendarTimestamp(startDate)}/${toGoogleCalendarTimestamp(endDate)}`;
  const url =
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(title)}` +
    `&dates=${encodeURIComponent(datesParam)}` +
    `&details=${encodeURIComponent(description)}` +
    `&location=${encodeURIComponent(location)}`;

  try {
    await Linking.openURL(url);
  } catch {
    showApiToast('error', 'Unable to open Calendar app on this device.');
  }
};
