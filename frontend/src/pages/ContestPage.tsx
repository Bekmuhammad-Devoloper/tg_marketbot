import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import api from '../services/api';

interface Contest {
  id: number;
  title: string;
  description: string;
  prize: string;
  prizeAmount: number;
  prizeType: string;
  winnersCount: number;
  endDate: string;
  status: string;
  channelId?: string;
  channelUsername?: string;
  channelTitle?: string;
  ticketPrice: number;
  imageUrl?: string;
  _count?: { participants: number };
  isParticipant?: boolean;
  isBotAdmin?: boolean;
  winners?: Array<{
    telegramId: string;
    username?: string;
    firstName?: string;
    position: number;
  }>;
}

// Modern SVG Icons
const TrophyIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
  </svg>
);

const TicketIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 10V6c0-1.11-.9-2-2-2H4c-1.1 0-1.99.89-1.99 2v4c1.1 0 1.99.9 1.99 2s-.89 2-2 2v4c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-4c-1.1 0-2-.9-2-2s.9-2 2-2zm-2-1.46c-1.19.69-2 1.99-2 3.46s.81 2.77 2 3.46V18H4v-2.54c1.19-.69 2-1.99 2-3.46 0-1.48-.8-2.77-1.99-3.46L4 6h16v2.54zM11 15h2v2h-2zm0-4h2v2h-2zm0-4h2v2h-2z"/>
  </svg>
);

const UsersIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
  </svg>
);

const ClockIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
  </svg>
);

const CheckIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
  </svg>
);

const StarIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </svg>
);

const CrownIcon = ({ className = "w-12 h-12" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
  </svg>
);

const ChannelIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
  </svg>
);

export default function ContestPage() {
  const { t } = useTranslation();
  const { user, updateUser } = useStore();
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState<number | null>(null);
  const [selectedContest, setSelectedContest] = useState<Contest | null>(null);
  const [ticketCount, setTicketCount] = useState(1);

  useEffect(() => {
    loadContests();
  }, []);

  const loadContests = async () => {
    try {
      const response = await api.get('/contest/active');
      setContests(response.data);
    } catch (error) {
      console.error('Failed to load contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const buyTicket = async (contestId: number, count: number = 1) => {
    if (!user) return;
    setBuying(contestId);
    
    try {
      const response = await api.post(`/contest/buy-ticket/${contestId}`, {
        telegramId: user.telegramId,
        username: user.username,
        firstName: user.firstName,
        ticketCount: count,
      });

      if (response.data.success) {
        updateUser({ bonusStars: response.data.newBalance });
        setContests(contests.map(c => 
          c.id === contestId 
            ? { 
                ...c, 
                isParticipant: true, 
                _count: { participants: (c._count?.participants || 0) + count } 
              }
            : c
        ));
        setSelectedContest(null);
        setTicketCount(1);
      } else {
        const errorMessages: Record<string, string> = {
          insufficient_balance: "⚠️ Balans yetarli emas! Stars sotib oling.",
          bot_not_admin: "⚠️ Bot kanalda admin emas!",
          contest_ended: "⚠️ Konkurs tugagan",
          not_channel_member: "⚠️ Siz kanalga a'zo emassiz!",
        };
        alert(errorMessages[response.data.error] || response.data.error);
      }
    } catch (error) {
      console.error('Failed to buy ticket:', error);
      alert("Xatolik yuz berdi");
    } finally {
      setBuying(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeLeft = (endDate: string) => {
    const end = new Date(endDate).getTime();
    const now = Date.now();
    const diff = end - now;

    if (diff <= 0) return { text: 'Tugagan', color: 'text-red-500', urgent: false };

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return { text: `${days}k ${hours}s`, color: 'text-green-500', urgent: false };
    if (hours > 0) return { text: `${hours}s ${minutes}d`, color: hours < 6 ? 'text-orange-500' : 'text-green-500', urgent: hours < 6 };
    return { text: `${minutes}d`, color: 'text-red-500', urgent: true };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-amber-200 dark:border-amber-900"></div>
            <div className="absolute inset-0 rounded-full border-4 border-amber-500 border-t-transparent animate-spin"></div>
            <TrophyIcon className="w-8 h-8 text-amber-500" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
        <div className="relative px-6 pt-8 pb-12">
          <div className="flex items-center gap-3 mb-2">
            <TrophyIcon className="w-8 h-8 text-amber-200" />
            <h1 className="text-3xl font-bold text-white">Konkurslar</h1>
          </div>
          <p className="text-amber-100 text-lg">Chipta oling, omadingizni sinab ko'ring!</p>
          
          {/* Balance */}
          <div className="mt-4 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
            <StarIcon className="w-6 h-6 text-yellow-300" />
            <span className="text-white font-bold text-lg">{user?.bonusStars || 0}</span>
            <span className="text-amber-100">Stars</span>
          </div>
        </div>
        
        {/* Wave */}
        <svg className="absolute bottom-0 left-0 right-0" viewBox="0 0 1440 60" fill="none">
          <path d="M0 60V30C240 50 480 10 720 30C960 50 1200 10 1440 30V60H0Z" className="fill-amber-50 dark:fill-gray-900"/>
        </svg>
      </div>

      {/* Contests List */}
      <div className="px-4 -mt-2 space-y-4">
        {contests.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-4 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center">
              <TrophyIcon className="w-12 h-12 text-amber-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Hozircha konkurslar yo'q
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Tez orada yangi konkurslar e'lon qilinadi!
            </p>
          </div>
        ) : (
          contests.map((contest) => {
            const timeLeft = getTimeLeft(contest.endDate);
            
            return (
              <div
                key={contest.id}
                className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg shadow-amber-500/10 overflow-hidden transform transition-all hover:scale-[1.02]"
              >
                {/* Contest Header */}
                <div className="relative">
                  {contest.imageUrl ? (
                    <img
                      src={contest.imageUrl}
                      alt={contest.title}
                      className="w-full h-44 object-cover"
                    />
                  ) : (
                    <div className="w-full h-44 bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 flex items-center justify-center">
                      <CrownIcon className="w-16 h-16 text-white/80" />
                    </div>
                  )}
                  
                  {/* Status Badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 ${
                      contest.status === 'active' 
                        ? 'bg-green-500 text-white' 
                        : contest.status === 'ended'
                        ? 'bg-gray-500 text-white'
                        : 'bg-blue-500 text-white'
                    }`}>
                      {contest.status === 'active' ? (
                        <><span className="w-2 h-2 bg-white rounded-full animate-pulse"></span> LIVE</>
                      ) : contest.status}
                    </span>
                  </div>
                  
                  {/* Time Badge */}
                  <div className="absolute top-3 right-3">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold bg-black/60 backdrop-blur-sm flex items-center gap-1 ${timeLeft.color}`}>
                      <ClockIcon className="w-3.5 h-3.5" /> {timeLeft.text}
                    </span>
                  </div>
                  
                  {/* Participant Badge */}
                  {contest.isParticipant && (
                    <div className="absolute bottom-3 right-3">
                      <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-green-500 text-white flex items-center gap-1">
                        <CheckIcon className="w-4 h-4" /> Qatnashyapsiz
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  {/* Title */}
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {contest.title}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                    {contest.description}
                  </p>

                  {/* Prize Card */}
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                        <span className="text-2xl">🎁</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Sovrin</p>
                        <p className="font-bold text-xl text-amber-600 dark:text-amber-400">
                          {contest.prize}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500 dark:text-gray-400">G'oliblar</p>
                        <p className="font-bold text-lg text-gray-900 dark:text-white">{contest.winnersCount}</p>
                      </div>
                    </div>
                  </div>

                  {/* Channel Info */}
                  {contest.channelUsername && (
                    <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl mb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                        <ChannelIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-blue-600 dark:text-blue-400">G'olib tanlash kanali</p>
                        <a 
                          href={`https://t.me/${contest.channelUsername}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-blue-700 dark:text-blue-300 hover:underline"
                        >
                          @{contest.channelUsername}
                        </a>
                      </div>
                      {contest.isBotAdmin ? (
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full flex items-center gap-1">
                          <CheckIcon className="w-3 h-3" /> Bot admin
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs rounded-full">
                          ⚠️ Bot admin emas
                        </span>
                      )}
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <UsersIcon className="w-5 h-5 mx-auto text-gray-400" />
                      <p className="font-bold text-lg text-gray-900 dark:text-white mt-1">
                        {contest._count?.participants || 0}
                      </p>
                      <p className="text-xs text-gray-500">Chipta</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <TicketIcon className="w-5 h-5 mx-auto text-amber-500" />
                      <p className="font-bold text-lg text-amber-600 dark:text-amber-400 mt-1">
                        {contest.ticketPrice || 10}⭐
                      </p>
                      <p className="text-xs text-gray-500">Narxi</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <ClockIcon className="w-5 h-5 mx-auto text-gray-400" />
                      <p className={`font-bold text-lg mt-1 ${timeLeft.color}`}>
                        {timeLeft.text}
                      </p>
                      <p className="text-xs text-gray-500">Qoldi</p>
                    </div>
                  </div>

                  {/* Winners (if contest ended) */}
                  {contest.status === 'ended' && contest.winners && contest.winners.length > 0 && (
                    <div className="mb-4 p-4 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-xl">
                      <p className="font-bold text-amber-800 dark:text-amber-300 mb-2 flex items-center gap-2">
                        <TrophyIcon className="w-5 h-5" /> G'oliblar:
                      </p>
                      {contest.winners.map((winner, idx) => (
                        <div key={idx} className="flex items-center gap-2 py-1">
                          <span className="text-lg">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {winner.firstName || winner.username || `User ${winner.telegramId.slice(-4)}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Buy Button */}
                  {contest.status === 'active' && (
                    <button
                      onClick={() => setSelectedContest(contest)}
                      disabled={buying === contest.id}
                      className="w-full py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg shadow-lg shadow-orange-500/30 disabled:opacity-50 transform transition-all active:scale-95 hover:shadow-xl flex items-center justify-center gap-2"
                    >
                      {buying === contest.id ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Yuklanmoqda...
                        </>
                      ) : (
                        <>
                          <TicketIcon className="w-5 h-5" />
                          Chipta olish - {contest.ticketPrice || 10}⭐
                        </>
                      )}
                    </button>
                  )}

                  {/* End Date */}
                  <p className="text-center text-xs text-gray-400 mt-3">
                    Tugash: {formatDate(contest.endDate)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Ticket Purchase Modal */}
      {selectedContest && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center"
          onClick={() => { setSelectedContest(null); setTicketCount(1); }}
        >
          <div 
            className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-t-3xl p-6 transform transition-transform"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-6"></div>
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              🎫 Chipta sotib olish
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {selectedContest.title}
            </p>

            {/* Channel warning */}
            {selectedContest.channelUsername && !selectedContest.isBotAdmin && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl mb-4 text-center">
                <p className="text-yellow-700 dark:text-yellow-400 text-sm">
                  ⚠️ Bot kanalda admin emas. Administrator botni kanalga admin qilishi kerak!
                </p>
              </div>
            )}

            {/* Ticket Counter */}
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 mb-6">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 text-center">Chipta soni</p>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                  className="w-12 h-12 bg-white dark:bg-gray-600 rounded-xl shadow-md flex items-center justify-center text-2xl font-bold text-gray-700 dark:text-white active:scale-95 transition-transform"
                >
                  -
                </button>
                <span className="text-4xl font-bold text-gray-900 dark:text-white w-20 text-center">
                  {ticketCount}
                </span>
                <button
                  onClick={() => setTicketCount(ticketCount + 1)}
                  className="w-12 h-12 bg-white dark:bg-gray-600 rounded-xl shadow-md flex items-center justify-center text-2xl font-bold text-gray-700 dark:text-white active:scale-95 transition-transform"
                >
                  +
                </button>
              </div>
            </div>

            {/* Quick Select */}
            <div className="flex gap-2 mb-6">
              {[1, 5, 10, 25].map((num) => (
                <button
                  key={num}
                  onClick={() => setTicketCount(num)}
                  className={`flex-1 py-2.5 rounded-xl font-semibold transition-all ${
                    ticketCount === num
                      ? 'bg-amber-500 text-white shadow-lg'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {num}x
                </button>
              ))}
            </div>

            {/* Total */}
            <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl mb-6">
              <span className="text-gray-600 dark:text-gray-400">Jami:</span>
              <span className="text-2xl font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                {(selectedContest.ticketPrice || 10) * ticketCount}
                <StarIcon className="w-6 h-6 text-yellow-500" />
              </span>
            </div>

            {/* Balance Check */}
            {(user?.bonusStars || 0) < (selectedContest.ticketPrice || 10) * ticketCount && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl mb-4 text-center">
                <p className="text-red-600 dark:text-red-400 text-sm">
                  ⚠️ Balans yetarli emas! Sizda: {user?.bonusStars || 0}⭐
                </p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSelectedContest(null);
                  setTicketCount(1);
                }}
                className="flex-1 py-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold active:scale-95 transition-transform"
              >
                Bekor qilish
              </button>
              <button
                onClick={() => buyTicket(selectedContest.id, ticketCount)}
                disabled={buying === selectedContest.id || (user?.bonusStars || 0) < (selectedContest.ticketPrice || 10) * ticketCount}
                className="flex-1 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold disabled:opacity-50 active:scale-95 transition-transform"
              >
                {buying === selectedContest.id ? 'Yuklanmoqda...' : 'Sotib olish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
