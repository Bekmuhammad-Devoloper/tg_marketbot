import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store';
import { Modal } from '../components/Modal';
import { StarIcon } from '../components/StarIcon';

export function ReferralPage() {
  const { t } = useTranslation();
  const { user, referralStats } = useStore();
  const [showPersonalLinkModal, setShowPersonalLinkModal] = useState(false);

  const referralLink = `https://t.me/tezstar_bot?start=${user?.referralCode || ''}`;
  const activeReferrals = referralStats?.activeReferrals || 0;
  const requiredReferrals = 10;

  const handleInvite = () => {
    const webApp = (window as any).Telegram?.WebApp;
    const shareText = `⭐ Telegram Stars va Premium'ni eng arzon narxda sotib oling!\n\n${referralLink}`;
    
    if (webApp) {
      webApp.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(shareText)}`);
    } else {
      navigator.clipboard.writeText(referralLink);
      alert('Link copied!');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    const webApp = (window as any).Telegram?.WebApp;
    if (webApp) {
      webApp.showAlert('Havola nusxalandi!');
    }
  };

  return (
    <div className="p-4 animate-fade-in">
      {/* Hero Card */}
      <div className="card-dark text-center mb-6">
        <div className="w-32 h-32 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
          <span className="text-6xl">🐣</span>
        </div>
        
        <h1 className="text-2xl font-bold mb-2">{t('referralTitle')}</h1>
        <p className="text-telegram-hint text-sm mb-6">
          {t('referralDescription')}
        </p>

        {/* Referral bonuses */}
        <div className="space-y-3 text-left mb-6">
          <div className="flex items-center gap-3 p-3 bg-telegram-bg rounded-xl">
            <StarIcon color="blue" size={24} />
            <div>
              <p className="font-medium">Telegram Premium</p>
              <p className="text-telegram-hint text-sm">
                {t('referralPremiumBonus', { amount: '15 ⭐' })}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 bg-telegram-bg rounded-xl">
            <StarIcon color="gold" size={24} />
            <div>
              <p className="font-medium">{t('yulduzlar')}</p>
              <p className="text-telegram-hint text-sm">
                {t('referralStarsBonus', { amount: '5 ⭐' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-telegram-bg rounded-xl">
            <div className="w-6 h-6 bg-telegram-button rounded-full flex items-center justify-center text-xs">
              👤
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium">Influencerlar uchun</p>
                <span className="px-2 py-0.5 bg-green-500 text-white text-xs rounded-full">
                  {t('new')}
                </span>
              </div>
              <p className="text-telegram-hint text-sm">
                {t('influencerNote')}
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              onClick={handleInvite}
              className="btn-primary flex-1"
            >
              {t('inviteFriends')}
            </button>
            <button
              onClick={handleCopyLink}
              className="w-12 h-12 bg-telegram-bg rounded-xl flex items-center justify-center"
            >
              📋
            </button>
          </div>
          
          <button
            onClick={() => setShowPersonalLinkModal(true)}
            className="btn-secondary w-full"
          >
            {t('getPersonalLink')}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="card mb-4">
        <h2 className="font-semibold mb-3">Sizning statistikangiz</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-telegram-bg rounded-xl">
            <p className="text-2xl font-bold">{referralStats?.totalReferrals || 0}</p>
            <p className="text-telegram-hint text-sm">{t('friends')}</p>
          </div>
          <div className="text-center p-3 bg-telegram-bg rounded-xl">
            <p className="text-2xl font-bold">{user?.bonusStars || 0}</p>
            <p className="text-telegram-hint text-sm">{t('bonusStars')}</p>
          </div>
        </div>
      </div>

      {/* Referral code */}
      <div className="card">
        <p className="text-telegram-hint text-sm mb-2">Sizning referral kodingiz:</p>
        <div className="flex items-center justify-between p-3 bg-telegram-bg rounded-xl">
          <code className="font-mono text-lg">{user?.referralCode || '...'}</code>
          <button
            onClick={handleCopyLink}
            className="text-telegram-button"
          >
            Nusxalash
          </button>
        </div>
      </div>

      {/* Personal Link Modal */}
      <Modal 
        isOpen={showPersonalLinkModal} 
        onClose={() => setShowPersonalLinkModal(false)}
      >
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <span className="text-4xl">🦊</span>
          </div>
          
          <h3 className="text-xl font-bold mb-2">{t('personalizedLink')}</h3>
          <p className="text-telegram-hint text-sm mb-6">
            {t('personalizedLinkDesc', { required: requiredReferrals })}
          </p>

          {/* Progress */}
          <div className="bg-telegram-bg rounded-xl p-4 mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span>{t('inviteProgress', { current: activeReferrals, required: requiredReferrals })}</span>
            </div>
            <div className="h-2 bg-telegram-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-telegram-button rounded-full transition-all"
                style={{ width: `${(activeReferrals / requiredReferrals) * 100}%` }}
              />
            </div>
          </div>

          <button
            disabled={activeReferrals < requiredReferrals}
            className="btn-primary w-full disabled:opacity-50 mb-3"
          >
            🔒 {t('createCustomLink')}
          </button>

          <p className="text-telegram-hint text-xs">
            {t('customLinkNote')}
          </p>
        </div>
      </Modal>
    </div>
  );
}
