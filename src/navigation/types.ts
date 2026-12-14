export type AuthStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Signup: undefined;
  Login: undefined;
  Otp: {
    mobileNumber: string;
    authMode: 'signup' | 'login' | 'parentConsent';
    is18Plus?: boolean;
    isParent?: boolean;
    fromSignup?: boolean;
  };
  ParentConsent: {
    isMinor?: boolean;
    userMobile?: string;
  } | undefined;
  LocationAccess: undefined;
  ProfileSetup: {
    selectedLocation?: string;
  };
  YourConcerns: undefined;
  PrivacyPolicy: undefined;
  TermsConditions: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Expert: {
    viewMode?: 'welzaa' | 'marketplace';
    initialCategory?: string;
    category?: string;
    categoryName?: string;
  } | undefined;
  AI: undefined;
  Session: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  WelzaaExpert: {
    initialCategory?: string;
  } | undefined;
  YourConcerns: undefined;
  ManageAddress: undefined;
  LocationAccess: {
    fromManageAddress?: boolean;
    onConfirmLocation?: (location: any) => void;
  } | undefined;
  Sos: undefined;
  Notification: undefined;
  ExpertDetail: {
    expertId?: string;
    expert?: any;
  };
  Wallet: undefined;
  AddMoney: undefined;
  TransactionDetails: {
    transactionId?: string;
    transaction?: {
      id: string;
      title?: string;
      subtitle?: string;
      date?: string;
      time?: string;
      amount?: string | number;
      type?: any;
      isPositive?: boolean;
      doctorName?: string;
      category?: string;
      duration?: string;
      mode?: string;
      bookingId?: string;
      balanceAfter?: number;
      reference?: string;
      description?: string;
      createdAt?: string;
      [key: string]: any;
    };
  } | undefined;
  ReferAFriend: undefined;
  PersonalInformation: {
    isMinor?: boolean;
  } | undefined;
  MoodHistory: undefined;
  JournalEntries: undefined;
  NewJournalEntry: undefined;
  JournalDetail: {
    entry?: any;
  } | undefined;
  EditJournalEntry: {
    entry?: any;
  } | undefined;
  WellnessArticleDetail: {
    article?: any;
  } | undefined;
  SendFeedback: undefined;
  Faq: undefined;
  AboutUs: undefined;
  PrivacyPolicy: undefined;
  TermsConditions: undefined;
  DeleteAccount: undefined;
  SessionDetails: {
    session?: any;
  } | undefined;
  JoinSession: {
    session?: any;
    isMinor?: boolean;
    initialCameraOn?: boolean;
    initialMicOn?: boolean;
  } | undefined;
  VideoCall: {
    session?: any;
    isMinor?: boolean;
    initialCameraOn?: boolean;
    initialMicOn?: boolean;
  } | undefined;
  RescheduleSession: {
    session?: any;
    isEligible?: boolean;
  } | undefined;
  CancelSession: {
    session?: any;
    isEligible?: boolean;
  } | undefined;
  RefundPolicy: undefined;
  SessionChat: {
    session?: any;
    doctorName?: string;
    bookingId?: string;
  } | undefined;
  LeaveReview: {
    session?: any;
    expert?: any;
  } | undefined;
  BookSessionMarketplace: {
    expertId?: string;
    expert?: any;
    category?: string;
    subCategory?: string;
  } | undefined;
  BookSessionWelzaaInstant: {
    category?: any;
    expert?: any;
    subCategory?: string;
    filters?: any;
  } | undefined;
  SelectTimeSlot: {
    expertId?: string;
    expert?: any;
    sessionType?: 'instant' | 'schedule';
    consultancyMode?: 'online' | 'offline';
    duration?: number | string;
    category?: string;
    subCategory?: string;
  } | undefined;
  ApplyCoupon: {
    expert?: any;
    bookingData?: any;
    prefilledCode?: string;
  } | undefined;
  PaymentOptions: {
    expert?: any;
    bookingData?: any;
  } | undefined;
  SessionBooked: {
    expert?: any;
    bookingData?: any;
    isQuestionnaireCompleted?: boolean;
  } | undefined;
  GetToKnowYou: {
    expert?: any;
    bookingData?: any;
    initialAnswers?: any;
    categoryId?: string;
    questionSet?: any;
    isQuestionnaireCompleted?: boolean;
    isViewMode?: boolean;
  } | undefined;
  FindingExpert: {
    expert?: any;
    bookingData?: any;
    categoryId?: string;
  } | undefined;
};

