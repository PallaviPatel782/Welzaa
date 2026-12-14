export interface Coupon {
  code: string;
  title: string;
  description: string;
  discountType: 'flat' | 'percent';
  discountValue: number;
  maxDiscount?: number | null;
  minOrderAmount: number;
  validTo: string;
  firstSessionOnly: boolean;
}

export interface CouponsData {
  coupons?: Coupon[];
}

export interface ValidateCouponPayload {
  code: string;
  amount: number;
}

export interface ValidateCouponData {
  coupon: Coupon;
  orderAmount: number;
  discount: number;
  finalAmount: number;
}

