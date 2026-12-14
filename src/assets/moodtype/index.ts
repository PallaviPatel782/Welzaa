import { theme } from '../../config/theme';

export const MOOD_GIFS = {
  angry: require('./Angry.gif'),
  anxious: require('./anxious.gif'),
  confused: require('./confused.gif'),
  connected: require('./connected.gif'),
  excited: require('./Excited.gif'),
  happy: require('./Happy.gif'),
  neutral: require('./Neutral.gif'),
  sad: require('./Sad.gif'),
  stressed: require('./Stressed.gif'),
  tired: require('./Tired.gif'),
};

export const MOOD_EMOJIS: Record<string, string> = {
  happy: '😊',
  excited: '🤩',
  connected: '🥰',
  neutral: '😐',
  sad: '😢',
  anxious: '😰',
  stressed: '😫',
  angry: '😠',
  tired: '😴',
  confused: '😕',
};

export interface MoodColorConfig {
  bg: string;
  text: string;
  border: string;
}

export const MOOD_COLORS: Record<string, MoodColorConfig> = {
  happy: { bg: theme.colors.moodHappyBg, text: theme.colors.moodHappyText, border: theme.colors.moodHappyBorder },
  excited: { bg: theme.colors.moodExcitedBg, text: theme.colors.moodExcitedText, border: theme.colors.moodExcitedBorder },
  connected: { bg: theme.colors.moodConnectedBg, text: theme.colors.crimson, border: theme.colors.badgeHeartPink },
  neutral: { bg: theme.colors.borderLight, text: theme.colors.subtextSlate, border: theme.colors.lightGray },
  sad: { bg: theme.colors.lightBlue, text: theme.colors.moodSadText, border: theme.colors.moodSadBorder },
  anxious: { bg: theme.colors.moodAnxiousBg, text: theme.colors.moodAnxiousText, border: theme.colors.moodAnxiousBorder },
  stressed: { bg: theme.colors.purpleBg, text: theme.colors.moodStressedText, border: theme.colors.moodStressedBorder },
  angry: { bg: theme.colors.moodAngryBg, text: theme.colors.moodAngryText, border: theme.colors.moodAngryBorder },
  tired: { bg: theme.colors.borderGray, text: theme.colors.darkText, border: theme.colors.slateGray },
  confused: { bg: theme.colors.yellowBg, text: theme.colors.moodConfusedText, border: theme.colors.moodConfusedBorder },
};

export const getMoodColor = (moodKey?: string): MoodColorConfig => {
  if (!moodKey) return MOOD_COLORS.happy;
  const key = moodKey.toLowerCase().trim();
  return MOOD_COLORS[key] || { bg: theme.colors.borderLight, text: theme.colors.subtextSlate, border: theme.colors.lightGray };
};

export const getMoodEmoji = (moodKey?: string): string => {
  if (!moodKey) return '😊';
  const key = moodKey.toLowerCase().trim();
  return MOOD_EMOJIS[key] || '😊';
};

export const getMoodGif = (moodKey?: string) => {
  if (!moodKey) return MOOD_GIFS.happy;
  const key = moodKey.toLowerCase().trim();
  switch (key) {
    case 'happy':
    case 'calm':
      return MOOD_GIFS.happy;
    case 'excited':
      return MOOD_GIFS.excited;
    case 'connected':
    case 'confident':
      return MOOD_GIFS.connected;
    case 'neutral':
    case 'numb':
      return MOOD_GIFS.neutral;
    case 'sad':
    case 'vulnerable':
      return MOOD_GIFS.sad;
    case 'anxious':
    case 'overwhelmed':
      return MOOD_GIFS.anxious;
    case 'stressed':
    case 'burnedout':
    case 'burned out':
      return MOOD_GIFS.stressed;
    case 'angry':
      return MOOD_GIFS.angry;
    case 'tired':
      return MOOD_GIFS.tired;
    case 'confused':
      return MOOD_GIFS.confused;
    default:
      return MOOD_GIFS.happy;
  }
};

