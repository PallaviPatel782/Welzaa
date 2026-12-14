export type BannerActionType = 'none' | 'coupon' | 'screen' | 'url' | string;

export interface BannerItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  actionType: BannerActionType;
  actionValue?: string;
}

export interface BannersResponseData {
  count: number;
  data: BannerItem[];
}

