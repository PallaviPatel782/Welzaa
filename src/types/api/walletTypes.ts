export interface WalletBalanceData {
  balance: number;
  currency: string;
  recentTransactions?: WalletTransactionItem[];
}

export interface WalletTransactionItem {
  id: string;
  _id?: string;
  type: 'credit' | 'debit';
  category:
    | 'topup'
    | 'booking_payment'
    | 'refund'
    | 'referral_reward'
    | 'admin_credit'
    | 'admin_debit'
    | 'account_closure'
    | string;
  amount: number;
  balanceAfter: number;
  description: string;
  reference?: string;
  createdAt: string;
}

export interface WalletTransactionsResponseData {
  transactions: WalletTransactionItem[];
  total?: number;
  page: number;
  limit: number;
  hasMore?: boolean;
}

export interface WalletConfigData {
  minTopup: number;
  maxTopup: number;
  minWithdraw: number;
  quickAmounts: number[];
  paymentsEnabled: boolean;
}

export interface TopupOrderPayload {
  amount: number;
}

export interface TopupOrderData {
  orderId: string;
  amount: number;
  amountPaise: number;
  currency: string;
  keyId: string;
}

export interface TopupVerifyPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface TopupVerifyData {
  balance: number;
  amount: number;
}

export interface WithdrawRequestPayload {
  amount: number;
  method: 'bank' | 'upi';
  accountHolder?: string;
  accountNumber?: string;
  ifsc?: string;
  upiId?: string;
}

export interface WithdrawalItem {
  id?: string;
  _id?: string;
  amount: number;
  method: string;
  status: 'pending' | 'paid' | 'rejected' | string;
  requestedAt?: string;
  accountHolder?: string;
  accountNumber?: string;
  ifsc?: string;
  upiId?: string;
  [key: string]: any;
}

export interface WithdrawalsResponseData {
  items: WithdrawalItem[];
  total?: number;
  page?: number;
  limit?: number;
}

