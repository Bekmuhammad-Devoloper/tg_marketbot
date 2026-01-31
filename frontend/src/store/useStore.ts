import { create } from 'zustand';

interface User {
  id: number;
  telegramId: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  languageCode: string;
  paymentMethod: string;
  bonusStars: number;
  referralCode: string;
}

interface ReferralStats {
  totalReferrals: number;
  activeReferrals: number;
  referralCode: string;
}

interface Prices {
  stars: Record<number, number>;
  premium: Record<number, number>;
}

type TabType = 'stars' | 'premium' | 'referral' | 'profile' | 'contest' | 'bonus' | 'games';

interface AppState {
  user: User | null;
  referralStats: ReferralStats | null;
  prices: Prices | null;
  isLoading: boolean;
  activeTab: TabType;
  
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  setReferralStats: (stats: ReferralStats | null) => void;
  setPrices: (prices: Prices | null) => void;
  setIsLoading: (loading: boolean) => void;
  setActiveTab: (tab: TabType) => void;
  updateLanguage: (lang: string) => void;
  updatePaymentMethod: (method: string) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  referralStats: null,
  prices: null,
  isLoading: true,
  activeTab: 'stars',
  
  setUser: (user) => set({ user }),
  updateUser: (updates) => set((state) => ({
    user: state.user ? { ...state.user, ...updates } : null,
  })),
  setReferralStats: (referralStats) => set({ referralStats }),
  setPrices: (prices) => set({ prices }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setActiveTab: (activeTab) => set({ activeTab }),
  
  updateLanguage: (languageCode) => set((state) => ({
    user: state.user ? { ...state.user, languageCode } : null,
  })),
  
  updatePaymentMethod: (paymentMethod) => set((state) => ({
    user: state.user ? { ...state.user, paymentMethod } : null,
  })),
}));
