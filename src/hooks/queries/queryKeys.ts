export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    userProfile: () => [...queryKeys.auth.all, 'profile'] as const,
  },
  experts: {
    all: ['experts'] as const,
    list: (filters?: Record<string, any>) =>
      [...queryKeys.experts.all, 'list', filters] as const,
    filters: () => [...queryKeys.experts.all, 'filters'] as const,
    categories: () => [...queryKeys.experts.all, 'categories'] as const,
    detail: (id: string) => [...queryKeys.experts.all, 'detail', id] as const,
    reviews: (id: string, limit?: number) =>
      [...queryKeys.experts.all, 'reviews', id, limit] as const,
    slotCalendar: (id: string, duration?: number, days?: number) =>
      [...queryKeys.experts.all, 'slotCalendar', id, duration, days] as const,
    slots: (id: string, date?: string, duration?: number) =>
      [...queryKeys.experts.all, 'slots', id, date, duration] as const,
  },
  sessions: {
    all: ['sessions'] as const,
    upcoming: () => [...queryKeys.sessions.all, 'upcoming'] as const,
    history: () => [...queryKeys.sessions.all, 'history'] as const,
    list: (tab?: string, page?: number) =>
      [...queryKeys.sessions.all, 'list', tab, page] as const,
    detail: (id: string) => [...queryKeys.sessions.all, 'detail', id] as const,
    quote: (expertId?: string, duration?: number, coupon?: string) =>
      [...queryKeys.sessions.all, 'quote', expertId, duration, coupon] as const,
    questions: (categoryId?: string) =>
      [...queryKeys.sessions.all, 'questions', categoryId] as const,
    answers: (id: string) =>
      [...queryKeys.sessions.all, 'answers', id] as const,
    invoice: (id: string) =>
      [...queryKeys.sessions.all, 'invoice', id] as const,
  },
  wallet: {
    all: ['wallet'] as const,
    balance: () => [...queryKeys.wallet.all, 'balance'] as const,
    transactions: (filter?: string, type?: string) =>
      [...queryKeys.wallet.all, 'transactions', { filter, type }] as const,
    detail: (id: string) => [...queryKeys.wallet.all, 'detail', id] as const,
    config: () => [...queryKeys.wallet.all, 'config'] as const,
    withdrawals: (page?: number) => [...queryKeys.wallet.all, 'withdrawals', page] as const,
  },
  profile: {
    all: ['profile'] as const,
    me: () => [...queryKeys.profile.all, 'me'] as const,
    concerns: () => [...queryKeys.profile.all, 'concerns'] as const,
    aadhar: () => [...queryKeys.profile.all, 'aadhar'] as const,
    addresses: () => [...queryKeys.profile.all, 'addresses'] as const,
  },
  mood: {
    all: ['mood'] as const,
    options: () => [...queryKeys.mood.all, 'options'] as const,
    today: () => [...queryKeys.mood.all, 'today'] as const,
    history: (params?: Record<string, any>) => [...queryKeys.mood.all, 'history', params] as const,
  },
  journal: {
    all: ['journal'] as const,
    list: (params?: Record<string, any>) => [...queryKeys.journal.all, 'list', params] as const,
    detail: (id: string) => [...queryKeys.journal.all, 'detail', id] as const,
    tags: () => [...queryKeys.journal.all, 'tags'] as const,
  },
  wellness: {
    all: ['wellness'] as const,
    articles: (params?: Record<string, any>) =>
      [...queryKeys.wellness.all, 'articles', params] as const,
    articleDetail: (id: string) =>
      [...queryKeys.wellness.all, 'articleDetail', id] as const,
    categories: () => [...queryKeys.wellness.all, 'categories'] as const,
    todayQuote: () => [...queryKeys.wellness.all, 'todayQuote'] as const,
  },
  faq: {
    all: ['faq'] as const,
    list: () => [...queryKeys.faq.all, 'list'] as const,
  },
  publicPages: {
    all: ['publicPages'] as const,
    detail: (type: string) => [...queryKeys.publicPages.all, 'detail', type] as const,
    list: () => [...queryKeys.publicPages.all, 'list'] as const,
  },
  sos: {
    all: ['sos'] as const,
    contacts: () => [...queryKeys.sos.all, 'contacts'] as const,
    helpline: () => [...queryKeys.sos.all, 'helpline'] as const,
  },
  feedback: {
    all: ['feedback'] as const,
    categories: () => [...queryKeys.feedback.all, 'categories'] as const,
  },
  coupons: {
    all: ['coupons'] as const,
    list: () => [...queryKeys.coupons.all, 'list'] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    list: (params?: Record<string, any>) =>
      [...queryKeys.notifications.all, 'list', params] as const,
    unreadCount: () => [...queryKeys.notifications.all, 'unreadCount'] as const,
  },
  referrals: {
    all: ['referrals'] as const,
    list: (page?: number, limit?: number) =>
      [...queryKeys.referrals.all, 'list', page, limit] as const,
  },
  banners: {
    all: ['banners'] as const,
    list: () => [...queryKeys.banners.all, 'list'] as const,
  },
  home: {
    all: ['home'] as const,
    data: () => [...queryKeys.home.all, 'data'] as const,
  },
  accountDeletion: {
    all: ['account-deletion'] as const,
    info: () => [...queryKeys.accountDeletion.all, 'info'] as const,
  },
  chat: {
    all: ['chat'] as const,
    history: (bookingId: string, page?: number, limit?: number) =>
      [...queryKeys.chat.all, 'history', bookingId, page, limit] as const,
  },
  orgCredits: {
    all: ['orgCredits'] as const,
    balance: () => [...queryKeys.orgCredits.all, 'balance'] as const,
    consultations: (status?: string) =>
      [...queryKeys.orgCredits.all, 'consultations', status] as const,
  },
  aiChat: {
    all: ['aiChat'] as const,
    sessions: () => [...queryKeys.aiChat.all, 'sessions'] as const,
  },
};

