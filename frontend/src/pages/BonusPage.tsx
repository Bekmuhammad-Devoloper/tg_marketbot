import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import api from '../services/api';

interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  totalClaimed: number;
  canClaim: boolean;
  nextBonusAt: string | null;
  nextBonusAmount: number;
}

interface VipStatus {
  level: string;
  totalSpent: number;
  bonusPercent: number;
  nextLevel: string | null;
  amountToNextLevel: number | null;
}

const DAILY_BONUS_AMOUNTS = [1, 2, 3, 4, 5, 7, 10];

const VIP_LEVELS = {
  bronze: { icon: '🥉', color: 'from-orange-400 to-orange-600', minSpent: 0 },
  silver: { icon: '🥈', color: 'from-gray-300 to-gray-500', minSpent: 100000 },
  gold: { icon: '🥇', color: 'from-yellow-400 to-yellow-600', minSpent: 500000 },
  platinum: { icon: '💎', color: 'from-purple-400 to-purple-600', minSpent: 1000000 },
};

export default function BonusPage() {
  const { t } = useTranslation();
  const { user, updateUser } = useStore();
  const [streakInfo, setStreakInfo] = useState<StreakInfo | null>(null);
  const [vipStatus, setVipStatus] = useState<VipStatus | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [claiming, setClaiming] = useState(false);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoResult, setPromoResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (user) {
      loadStreakInfo();
      loadVipStatus();
    }
  }, [user]);

  const loadStreakInfo = async () => {
    try {
      const response = await api.get(`/bonus/daily/streak/${user?.telegramId}`);
      setStreakInfo(response.data);
    } catch (error) {
      console.error('Failed to load streak info:', error);
    }
  };

  const loadVipStatus = async () => {
    try {
      const response = await api.get(`/bonus/vip/${user?.telegramId}`);
      setVipStatus(response.data);
    } catch (error) {
      console.error('Failed to load VIP status:', error);
    }
  };

  const claimDailyBonus = async () => {
    if (!user || !streakInfo?.canClaim) return;
    setClaiming(true);

    try {
      const response = await api.post('/bonus/daily/claim', {
        telegramId: user.telegramId,
      });

      if (response.data.success) {
        updateUser({ bonusStars: user.bonusStars + response.data.bonusAmount });
        loadStreakInfo();
      }
    } catch (error) {
      console.error('Failed to claim bonus:', error);
    } finally {
      setClaiming(false);
    }
  };

  const usePromoCode = async () => {
    if (!user || !promoCode.trim()) return;
    setPromoLoading(true);
    setPromoResult(null);

    try {
      const response = await api.post('/bonus/promo/use', {
        telegramId: user.telegramId,
        code: promoCode,
      });

      if (response.data.success) {
        setPromoResult({ success: true, message: 'Promo kod muvaffaqiyatli ishlatildi!' });
        setPromoCode('');
        if (response.data.promo?.type === 'stars') {
          updateUser({ bonusStars: user.bonusStars + response.data.promo.value });
        }
      } else {
        const errorMessages: Record<string, string> = {
          promo_not_found: 'Promo kod topilmadi',
          promo_inactive: 'Promo kod faol emas',
          promo_expired: "Promo kod muddati o'tgan",
          promo_max_uses: 'Promo kod limiti tugagan',
          promo_already_used: 'Siz bu promo kodni oldin ishlatgansiz',
        };
        setPromoResult({ 
          success: false, 
          message: errorMessages[response.data.error] || 'Xatolik yuz berdi' 
        });
      }
    } catch (error) {
      setPromoResult({ success: false, message: 'Xatolik yuz berdi' });
    } finally {
      setPromoLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  };

  const getVipProgress = () => {
    if (!vipStatus) return 0;
    const currentLevel = VIP_LEVELS[vipStatus.level as keyof typeof VIP_LEVELS];
    const nextLevel = vipStatus.nextLevel ? VIP_LEVELS[vipStatus.nextLevel as keyof typeof VIP_LEVELS] : null;
    
    if (!nextLevel) return 100;
    
    const progress = ((vipStatus.totalSpent - currentLevel.minSpent) / (nextLevel.minSpent - currentLevel.minSpent)) * 100;
    return Math.min(progress, 100);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 text-white p-6">
        <h1 className="text-2xl font-bold">🎁 Bonuslar</h1>
        <p className="text-green-100 mt-1">Kunlik sovrinlar va maxsus takliflar</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Daily Bonus Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              🔥 Kunlik Bonus
            </h2>
          </div>

          <div className="p-4">
            {/* Streak Display */}
            <div className="flex items-center justify-center gap-2 mb-4">
              {DAILY_BONUS_AMOUNTS.map((amount, index) => (
                <div
                  key={index}
                  className={`flex flex-col items-center p-2 rounded-lg transition-all ${
                    streakInfo && index < streakInfo.currentStreak
                      ? 'bg-green-100 dark:bg-green-900/30'
                      : streakInfo && index === streakInfo.currentStreak && streakInfo.canClaim
                      ? 'bg-orange-100 dark:bg-orange-900/30 ring-2 ring-orange-500 animate-pulse'
                      : 'bg-gray-100 dark:bg-gray-700'
                  }`}
                >
                  <span className="text-xs text-gray-500 dark:text-gray-400">{index + 1}k</span>
                  <span className="font-bold text-sm">⭐{amount}</span>
                  {streakInfo && index < streakInfo.currentStreak && (
                    <span className="text-green-500">✓</span>
                  )}
                </div>
              ))}
            </div>

            {/* Streak Info */}
            <div className="grid grid-cols-3 gap-2 mb-4 text-center">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">Joriy streak</p>
                <p className="font-bold text-lg text-orange-500">🔥 {streakInfo?.currentStreak || 0}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">Eng uzun</p>
                <p className="font-bold text-lg text-purple-500">🏆 {streakInfo?.longestStreak || 0}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">Jami olgan</p>
                <p className="font-bold text-lg text-blue-500">⭐ {streakInfo?.totalClaimed || 0}</p>
              </div>
            </div>

            {/* Claim Button */}
            <button
              onClick={claimDailyBonus}
              disabled={!streakInfo?.canClaim || claiming}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                streakInfo?.canClaim
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-lg transform hover:scale-[1.02]'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              {claiming ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Yuklanmoqda...
                </span>
              ) : streakInfo?.canClaim ? (
                `🎁 Olish (+${streakInfo?.nextBonusAmount || 1} Stars)`
              ) : (
                '⏰ Ertaga qaytib keling!'
              )}
            </button>
          </div>
        </div>

        {/* VIP Status Card */}
        {vipStatus && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
            <div className={`bg-gradient-to-r ${VIP_LEVELS[vipStatus.level as keyof typeof VIP_LEVELS]?.color || 'from-gray-400 to-gray-600'} p-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  {VIP_LEVELS[vipStatus.level as keyof typeof VIP_LEVELS]?.icon} VIP {vipStatus.level.toUpperCase()}
                </h2>
                <span className="bg-white/20 px-3 py-1 rounded-full text-white text-sm">
                  +{vipStatus.bonusPercent}% bonus
                </span>
              </div>
            </div>

            <div className="p-4">
              {/* Progress to next level */}
              {vipStatus.nextLevel && (
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500 dark:text-gray-400">
                      Keyingi daraja: {vipStatus.nextLevel.toUpperCase()}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">
                      {formatNumber(vipStatus.amountToNextLevel || 0)} so'm qoldi
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${VIP_LEVELS[vipStatus.nextLevel as keyof typeof VIP_LEVELS]?.color} transition-all`}
                      style={{ width: `${getVipProgress()}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* VIP Benefits */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                <p className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                  VIP imtiyozlari:
                </p>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  <li>✅ Har bir xaridda +{vipStatus.bonusPercent}% bonus stars</li>
                  <li>✅ Maxsus konkurslar</li>
                  <li>✅ Tezkor yordam</li>
                  {vipStatus.level === 'gold' || vipStatus.level === 'platinum' ? (
                    <li>✅ Eksklyuziv promo kodlar</li>
                  ) : null}
                </ul>
              </div>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-3">
                Jami xaridlar: {formatNumber(vipStatus.totalSpent)} so'm
              </p>
            </div>
          </div>
        )}

        {/* Promo Code Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              🎟️ Promo Kod
            </h2>
          </div>

          <div className="p-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
              Promo kod bilan bepul Stars yoki chegirmalar oling!
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="Promo kodni kiriting"
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <button
                onClick={usePromoCode}
                disabled={promoLoading || !promoCode.trim()}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold disabled:opacity-50"
              >
                {promoLoading ? '...' : 'Ishlatish'}
              </button>
            </div>

            {promoResult && (
              <div
                className={`mt-3 p-3 rounded-lg text-sm ${
                  promoResult.success
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}
              >
                {promoResult.success ? '✅' : '❌'} {promoResult.message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
