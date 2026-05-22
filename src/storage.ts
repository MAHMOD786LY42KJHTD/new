import { AppData } from './types';
import { DEFAULT_WALLET_NAMES } from './constants';

const KEY = 'mybudget_data_v2';

export const defaultData: AppData = {
  salary: 0,
  bonus: 0,
  budgetLimit: 0,
  wallets: { wahda: 0, naqdw: 0, emergency: 0, shamal: 0 },
  limits: { wahda: 0, naqdw: 0, emergency: 0, shamal: 0 },
  expenses: [],
  transfers: [],
  monthHistory: [],
  currentMonth: '',
  savingsGoal: 6000,
  walletNames: { ...DEFAULT_WALLET_NAMES },
  currency: 'LYD',
  currencySymbol: 'د.ل',
  isFirstTime: true,
  notificationsEnabled: true,
  notifTypes: { daily: true, savings: true, tips: true, budget: true },
  pin: '',
  pinEnabled: false,
  subscriptionStatus: 'trial',
  trialStartDate: new Date().toISOString(),
  theme: 'dark',
};

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaultData };
    const parsed = JSON.parse(raw);
    // merge with defaults to handle new fields
    return {
      ...defaultData,
      ...parsed,
      wallets: { ...defaultData.wallets, ...parsed.wallets },
      limits: { ...defaultData.limits, ...parsed.limits },
      walletNames: { ...defaultData.walletNames, ...parsed.walletNames },
      notifTypes: { ...defaultData.notifTypes, ...parsed.notifTypes },
    };
  } catch {
    return { ...defaultData };
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Save failed', e);
  }
}
