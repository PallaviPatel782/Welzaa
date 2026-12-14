export interface ReferredFriendItem {
  id: string;
  mobile: string;
  joinedAt: string;
  status: 'rewarded' | 'pending' | 'deleted' | string;
  reward: number | null;
}

export interface ReferralData {
  referralCode: string;
  rewardPerReferral: number;
  totalReferred: number;
  totalRewarded: number;
  totalEarned: number;
  page: number;
  totalPages: number;
  friends: ReferredFriendItem[];
  shareUrl?: string;
  appLink?: string;
  androidAppLink?: string;
  iosAppLink?: string;
}

