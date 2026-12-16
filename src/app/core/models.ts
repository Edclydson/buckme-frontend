export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  buckTag: string;
  avatarColor: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface AccountSummary {
  accountId: string;
  accountNumber: string;
  fullName: string;
  email: string;
  buckTag: string;
  avatarColor: string;
  checkingBalance: number;
  checkingLimit: number;
  savingsBalance: number;
  savingsLocked: boolean;
  pocketCash: number;
  pocketCashLimit: number;
  tier: 'STARTER' | 'HUSTLER' | 'VICE_VIP' | 'PREMIUM_BLACK';
  tierLabel: string;
  tierPerk: string;
  nextTier: string | null;
  nextTierLabel: string | null;
  nextTierRequiredSavings: number | null;
}

export interface RecipientLookup {
  fullName: string;
  buckTag: string;
  avatarColor: string;
  tierLabel: string;
}

export interface TransactionItem {
  id: string;
  type:
    | 'BUCKPIX_SENT'
    | 'BUCKPIX_RECEIVED'
    | 'BUCK_YOURSELF'
    | 'SAVINGS_WITHDRAW'
    | 'ATM_DEPOSIT'
    | 'ATM_WITHDRAW'
    | 'WELCOME_BONUS';
  direction: 'CREDIT' | 'DEBIT' | 'INTERNAL';
  amount: number;
  balanceAfter: number;
  counterpartyTag: string | null;
  counterpartyName: string | null;
  description: string | null;
  createdAt: string;
}

export interface OperationResult {
  transaction: TransactionItem;
  account: AccountSummary;
  tierUpgraded: boolean;
  sfxCue: SfxCue;
}

export interface StatementResponse {
  items: TransactionItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PendingTransactionItem {
  id: string;
  senderName: string;
  senderTag: string;
  senderAvatarColor: string;
  amount: number;
  description: string | null;
  status: 'PENDING' | 'CLAIMED' | 'DECLINED';
  createdAt: string;
}

export interface VirtualCard {
  id: string;
  holderName: string;
  cardNumber: string;
  maskedNumber: string;
  cvv: string;
  expiryMonth: number;
  expiryYear: number;
  spendingLimit: number;
  frozen: boolean;
  blackCard: boolean;
  tierLabel: string;
}

export type SfxCue =
  | 'tap'
  | 'step'
  | 'open'
  | 'thud'
  | 'transfer'
  | 'deposit'
  | 'buck_yourself'
  | 'tier_up'
  | 'card_flip'
  | 'error_limit';
