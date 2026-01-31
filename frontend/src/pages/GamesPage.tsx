import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import api from '../services/api';

type GameTab = 'spin' | 'lottery' | 'leaderboard';

interface LeaderboardEntry {
  telegramId: string;
  username: string;
  firstName: string;
  totalWon: number;
}

const SPIN_PRIZES = [
  { id: 1, label: '1 ⭐', color: '#FFB800' },
  { id: 2, label: '2 ⭐', color: '#00D9FF' },
  { id: 3, label: '5 ⭐', color: '#FF6B6B' },
  { id: 4, label: '10 ⭐', color: '#4ECDC4' },
  { id: 5, label: '25 ⭐', color: '#A855F7' },
  { id: 6, label: '50 ⭐', color: '#F97316' },
  { id: 7, label: '100 ⭐', color: '#10B981' },
  { id: 8, label: '🎰 500', color: '#EF4444' },
];

export default function GamesPage() {
  const { t } = useTranslation();
  const { user, updateUser } = useStore();
  const [activeTab, setActiveTab] = useState<GameTab>('spin');
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<{ type: string; value: number } | null>(null);
  const [rotation, setRotation] = useState(0);
  const [lotteryNumber, setLotteryNumber] = useState(50);
  const [betAmount, setBetAmount] = useState(1);
  const [lotteryResult, setLotteryResult] = useState<any>(null);
  const [lotteryPlaying, setLotteryPlaying] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    if (activeTab === 'leaderboard') {
      loadLeaderboard();
    }
  }, [activeTab]);

  const loadLeaderboard = async () => {
    try {
      const response = await api.get('/games/leaderboard?type=all&limit=20');
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    }
  };

  const spinWheel = async () => {
    if (!user || spinning || user.bonusStars < betAmount) return;
    
    setSpinning(true);
    setSpinResult(null);

    try {
      const response = await api.post('/games/spin', {
        telegramId: user.telegramId,
        betAmount,
      });

      if (response.data.success) {
        // Random rotation + prize position
        const newRotation = rotation + 1800 + Math.random() * 360;
        setRotation(newRotation);

        // Wait for animation
        setTimeout(() => {
          setSpinResult(response.data.prize);
          updateUser({ bonusStars: response.data.newBalance });
          setSpinning(false);
        }, 4000);
      } else {
        setSpinning(false);
        alert(response.data.error);
      }
    } catch (error) {
      setSpinning(false);
      console.error('Spin failed:', error);
    }
  };

  const playLottery = async () => {
    if (!user || lotteryPlaying || user.bonusStars < betAmount) return;

    setLotteryPlaying(true);
    setLotteryResult(null);

    try {
      const response = await api.post('/games/lottery', {
        telegramId: user.telegramId,
        chosenNumber: lotteryNumber,
        betAmount,
      });

      setTimeout(() => {
        setLotteryResult(response.data);
        if (response.data.success) {
          updateUser({ bonusStars: response.data.newBalance });
        }
        setLotteryPlaying(false);
      }, 2000);
    } catch (error) {
      setLotteryPlaying(false);
      console.error('Lottery failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
        <h1 className="text-2xl font-bold">🎮 O'yinlar</h1>
        <p className="text-indigo-100 mt-1">Stars yuting va zavqlaning!</p>
        <div className="mt-3 bg-white/20 rounded-lg p-2 inline-flex items-center gap-2">
          <span>⭐</span>
          <span className="font-bold">{user?.bonusStars || 0} Stars</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        {(['spin', 'lottery', 'leaderboard'] as GameTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-center font-medium transition-all ${
              activeTab === tab
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'spin' && '🎡 G\'ildirak'}
            {tab === 'lottery' && '🎲 Lotereya'}
            {tab === 'leaderboard' && '🏆 Top'}
          </button>
        ))}
      </div>

      <div className="p-4">
        {/* Spin Wheel Tab */}
        {activeTab === 'spin' && (
          <div className="flex flex-col items-center">
            {/* Wheel */}
            <div className="relative w-72 h-72 mb-6">
              <div
                className="w-full h-full rounded-full border-8 border-yellow-400 shadow-2xl transition-transform duration-[4000ms] ease-out"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  background: `conic-gradient(
                    ${SPIN_PRIZES.map((p, i) => 
                      `${p.color} ${i * 45}deg ${(i + 1) * 45}deg`
                    ).join(', ')}
                  )`,
                }}
              >
                {SPIN_PRIZES.map((prize, index) => (
                  <div
                    key={prize.id}
                    className="absolute text-white font-bold text-sm"
                    style={{
                      top: '50%',
                      left: '50%',
                      transform: `rotate(${index * 45 + 22.5}deg) translateY(-100px)`,
                      transformOrigin: '0 0',
                    }}
                  >
                    {prize.label}
                  </div>
                ))}
              </div>
              {/* Pointer */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-[15px] border-r-[15px] border-t-[25px] border-l-transparent border-r-transparent border-t-red-500 z-10"></div>
            </div>

            {/* Result */}
            {spinResult && (
              <div className="mb-4 text-center animate-bounce">
                <p className="text-2xl font-bold text-green-500">
                  🎉 {spinResult.value > 0 ? `+${spinResult.value} Stars!` : "Keyingi safar omad!"}
                </p>
              </div>
            )}

            {/* Bet Amount */}
            <div className="w-full max-w-xs mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tikish miqdori
              </label>
              <div className="flex gap-2">
                {[1, 5, 10, 25].map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setBetAmount(amount)}
                    className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                      betAmount === amount
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {amount}⭐
                  </button>
                ))}
              </div>
            </div>

            {/* Spin Button */}
            <button
              onClick={spinWheel}
              disabled={spinning || (user?.bonusStars || 0) < betAmount}
              className="w-full max-w-xs py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-2xl font-bold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all"
            >
              {spinning ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                  Aylanmoqda...
                </span>
              ) : (
                `🎰 Aylantirish (-${betAmount}⭐)`
              )}
            </button>
          </div>
        )}

        {/* Lottery Tab */}
        {activeTab === 'lottery' && (
          <div className="max-w-md mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-center mb-4 text-gray-900 dark:text-white">
                🎲 Lucky Number
              </h3>
              <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
                1-100 orasidan raqam tanlang. To'g'ri raqam = x100!
              </p>

              {/* Number Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-center">
                  Sizning raqamingiz: <span className="text-2xl font-bold text-indigo-600">{lotteryNumber}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={lotteryNumber}
                  onChange={(e) => setLotteryNumber(parseInt(e.target.value))}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-indigo-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1</span>
                  <span>50</span>
                  <span>100</span>
                </div>
              </div>

              {/* Bet Amount */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tikish miqdori
                </label>
                <div className="flex gap-2">
                  {[1, 5, 10, 25].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setBetAmount(amount)}
                      className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                        betAmount === amount
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {amount}⭐
                    </button>
                  ))}
                </div>
              </div>

              {/* Prizes Info */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-6">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Yutish koeffitsientlari:</p>
                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <div>
                    <p className="font-bold text-green-500">🎯 x100</p>
                    <p className="text-xs text-gray-500">Aniq raqam</p>
                  </div>
                  <div>
                    <p className="font-bold text-blue-500">🔥 x10</p>
                    <p className="text-xs text-gray-500">±1 farq</p>
                  </div>
                  <div>
                    <p className="font-bold text-orange-500">✨ x2</p>
                    <p className="text-xs text-gray-500">±5 farq</p>
                  </div>
                </div>
              </div>

              {/* Result */}
              {lotteryResult && (
                <div className={`mb-4 p-4 rounded-xl text-center ${
                  lotteryResult.winAmount > 0 
                    ? 'bg-green-100 dark:bg-green-900/30' 
                    : 'bg-red-100 dark:bg-red-900/30'
                }`}>
                  <p className="text-3xl font-bold mb-2">
                    {lotteryResult.luckyNumber}
                  </p>
                  <p className={`font-semibold ${
                    lotteryResult.winAmount > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {lotteryResult.winAmount > 0 
                      ? `🎉 +${lotteryResult.winAmount} Stars (x${lotteryResult.multiplier})!`
                      : '😔 Keyingi safar omad!'}
                  </p>
                </div>
              )}

              {/* Play Button */}
              <button
                onClick={playLottery}
                disabled={lotteryPlaying || (user?.bonusStars || 0) < betAmount}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold text-lg shadow-lg disabled:opacity-50 transform hover:scale-105 transition-all"
              >
                {lotteryPlaying ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                    Natija...
                  </span>
                ) : (
                  `🎲 O'ynash (-${betAmount}⭐)`
                )}
              </button>
            </div>
          </div>
        )}

        {/* Leaderboard Tab */}
        {activeTab === 'leaderboard' && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-4">
              <h3 className="text-xl font-bold text-white text-center">🏆 Top Yutuvchilar</h3>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {leaderboard.map((entry, index) => (
                <div
                  key={entry.telegramId}
                  className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                    index === 0 ? 'bg-yellow-500' :
                    index === 1 ? 'bg-gray-400' :
                    index === 2 ? 'bg-orange-600' :
                    'bg-gray-300 text-gray-700'
                  }`}>
                    {index < 3 ? ['🥇', '🥈', '🥉'][index] : index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {entry.firstName || entry.username || `User ${entry.telegramId.slice(-4)}`}
                    </p>
                    <p className="text-sm text-gray-500">@{entry.username || 'anonymous'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-500">+{entry.totalWon}</p>
                    <p className="text-xs text-gray-500">Stars</p>
                  </div>
                </div>
              ))}

              {leaderboard.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  <p className="text-4xl mb-2">🎮</p>
                  <p>Hali hech kim o'ynamagan</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
