export interface HomeUserData {
  id?: string;
  name?: string;
  profileImage?: string | null;
  city?: string | null;
  [key: string]: any;
}

export interface HomeUpcomingSession {
  id?: string;
  _id?: string;
  bookingType?: 'instant' | 'scheduled' | string;
  status?: string;
  searchStatus?: 'searching' | 'accepted' | 'completed' | 'cancelled' | string | null;
  doctorName?: string;
  specialty?: string;
  category?: string;
  date?: string;
  startTime?: string;
  time?: string;
  durationMinutes?: number;
  duration?: number | string;
  canJoin?: boolean;
  joinMessage?: string | null;
  expert?: {
    id?: string;
    name?: string;
    profileImage?: string | null;
    professionalTitle?: string;
  };
  [key: string]: any;
}

export interface HomeWelzaaExpert {
  available?: boolean;
  startingPrice?: number;
  [key: string]: any;
}

export interface HomeCategoryItem {
  id: string;
  label: string;
  name?: string;
  icon?: string;
  isMore?: boolean;
  [key: string]: any;
}

export interface HomeBannerItem {
  id?: string;
  _id?: string;
  imageUrl?: string;
  image?: string;
  actionType?: 'none' | 'coupon' | 'screen' | 'url' | string;
  actionValue?: string;
  title?: string;
  [key: string]: any;
}

export interface HomeArticleItem {
  id: string;
  _id?: string;
  title: string;
  imageUrl?: string;
  image?: string;
  category?: string;
  readTime?: string;
  [key: string]: any;
}

export interface HomeDailyQuote {
  text?: string;
  author?: string;
}

export interface HomeMoodData {
  loggedToday?: boolean;
  mood?: string;
  [key: string]: any;
}

export interface HomeProfileNextAction {
  key?: string;
  screen?: string;
  title?: string;
  [key: string]: any;
}

export interface HomeProfileBar {
  percent?: number;
  status?: 'complete' | 'incomplete' | string;
  nextAction?: HomeProfileNextAction | null;
  sosStatus?: 'complete' | 'incomplete' | string | null;
  [key: string]: any;
}

export interface HomeOfferCardItem {
  headline: string;
  subtitle: string;
  code: string;
  theme: 'blue' | 'green' | string;
  [key: string]: any;
}

export interface HomeExpertCardStep {
  step: number;
  label: string;
}

export interface HomeExpertCardCta {
  label: string;
  action: 'instant_match' | 'browse_experts' | string;
}

export interface HomeExpertCardItem {
  type: 'welzaa' | 'marketplace' | string;
  label: string;
  badge: string;
  title: string;
  available: boolean;
  startingPrice?: number | null;
  priceNote?: string;
  steps?: HomeExpertCardStep[];
  cta: HomeExpertCardCta;
  [key: string]: any;
}

export interface HomeData {
  user?: HomeUserData | null;
  unreadNotifications?: number;
  walletBalance?: number;
  upcomingSession?: HomeUpcomingSession | null;
  welzaaExpert?: HomeWelzaaExpert | null;
  expertCards?: HomeExpertCardItem[];
  offerCards?: HomeOfferCardItem[];
  categories?: HomeCategoryItem[];
  banners?: HomeBannerItem[];
  articles?: HomeArticleItem[];
  dailyQuote?: HomeDailyQuote | null;
  mood?: HomeMoodData | null;
  profile?: HomeProfileBar | null;
  [key: string]: any;
}
