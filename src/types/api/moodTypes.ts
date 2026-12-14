export type MoodType =
  | 'happy'
  | 'excited'
  | 'connected'
  | 'neutral'
  | 'sad'
  | 'anxious'
  | 'stressed'
  | 'angry'
  | 'tired'
  | 'confused'
  | string;

export interface MoodOptionItem {
  key: string;
  label: string;
  emoji?: string;
  description?: string;
  feelings: string[];
}

export interface MoodOptionsData {
  moods: string[];
  moodOptions?: MoodOptionItem[];
  reasons: string[];
}

export interface LogMoodPayload {
  mood: string;
  feelings?: string[];
  customFeeling?: string;
  reason?: string;
  note?: string;
}

export interface MoodEntry {
  id?: string;
  _id?: string;
  date: string;
  mood: string;
  feelings?: string[];
  customFeeling?: string | null;
  reason?: string | null;
  note?: string | null;
  updatedAt?: string;
}

export interface MoodHistorySummary {
  total: number;
  counts: Record<string, number>;
  mostFrequent: string | null;
}

export type MoodRangeType =
  | 'last_7_days'
  | 'last_30_days'
  | 'this_month'
  | 'last_month'
  | 'custom';

export interface MoodHistoryParams {
  range?: MoodRangeType;
  from?: string;
  to?: string;
}

export interface MoodHistoryRange {
  name: MoodRangeType | string;
  from: string;
  to: string;
}

export interface MoodHistoryData {
  range: MoodHistoryRange;
  today: MoodEntry | null;
  summary: MoodHistorySummary;
  entries: MoodEntry[];
}
