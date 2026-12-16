import { AccountSummary } from '../core/models';

export const accountFixture: AccountSummary = {
  accountId: 'test-account',
  accountNumber: 'BM-1234',
  fullName: 'Test Account',
  email: 'account@example.test',
  buckTag: 'test.account',
  avatarColor: '#652cd8',
  checkingBalance: 2500,
  checkingLimit: 15000,
  savingsBalance: 200,
  savingsLocked: false,
  pocketCash: 500,
  pocketCashLimit: 5000,
  tier: 'STARTER',
  tierLabel: 'Starter',
  tierPerk: 'Starter perks',
  nextTier: 'HUSTLER',
  nextTierLabel: 'Hustler',
  nextTierRequiredSavings: 10000,
};
