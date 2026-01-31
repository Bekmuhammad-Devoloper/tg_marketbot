import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store';
import { apiService } from '../services/api';
import { StarIcon } from '../components/StarIcon';
import { Modal } from '../components/Modal';

export function PremiumPage() {
  const { t } = useTranslation();
  const { user, prices } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMonths, setSelectedMonths] = useState<number | null>(null);
  const [isGift, setIsGift] = useState(false);
  const [recipientUsername, setRecipientUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const premiumPrices = prices?.premium || { 1: 65000, 3: 180000, 6: 330000, 12: 600000 };

  const handleBuyClick = () => {
    setIsModalOpen(true);
  };

  const handleSelectMonths = (months: number) => {
    setSelectedMonths(months);
  };

  const handlePurchase = async () => {
    if (!selectedMonths || !user) return;
    
    setIsLoading(true);
    try {
      const result = await apiService.createOrder({
        telegramId: user.telegramId,
        type: 'premium',
        quantity: selectedMonths,
        paymentMethod: user.paymentMethod,
        recipientUsername: isGift ? recipientUsername : undefined,
      });

      if (result.paymentUrl) {
        const webApp = (window as any).Telegram?.WebApp;
        if (webApp) {
          webApp.openLink(result.paymentUrl);
        } else {
          window.open(result.paymentUrl, '_blank');
        }
      }
      
      setIsModalOpen(false);
      setSelectedMonths(null);
      setIsGift(false);
      setRecipientUsername('');
    } catch (error) {
      console.error('Purchase error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMonthLabel = (months: number) => {
    if (months === 1) return `1 ${t('month')}`;
    return `${months} ${t('months')}`;
  };

  return (
    <div className="p-4 animate-fade-in">
      {/* Hero Card */}
      <div className="card-dark text-center mb-6">
        {/* Sparkles */}
        <div className="relative h-40 flex items-center justify-center">
          <div className="absolute top-4 left-1/4 text-star-blue text-xs animate-sparkle">✦</div>
          <div className="absolute top-8 right-1/4 text-star-blue text-sm animate-sparkle delay-300">✦</div>
          <div className="absolute bottom-8 left-1/3 text-star-blue text-xs animate-sparkle delay-500">✦</div>
          <div className="absolute bottom-4 right-1/3 text-star-blue text-sm animate-sparkle delay-700">✦</div>
          
          <StarIcon color="blue" size={80} className="animate-pulse-slow" />
        </div>
        
        <h1 className="text-2xl font-bold mb-2">{t('telegramPremium')}</h1>
        <p className="text-telegram-hint text-sm leading-relaxed max-w-xs mx-auto">
          {t('premiumDescription')}
        </p>
        
        <button
          onClick={handleBuyClick}
          className="btn-primary w-full mt-6"
        >
          {t('buyPremium')}
        </button>
      </div>

      {/* Premium Packages */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold mb-3">Premium paketlari</h2>
        {Object.entries(premiumPrices).map(([months, price]) => (
          <button
            key={months}
            onClick={() => {
              setSelectedMonths(parseInt(months));
              setIsModalOpen(true);
            }}
            className="list-item w-full"
          >
            <div className="flex items-center gap-3">
              <StarIcon color="blue" size={32} />
              <span className="font-medium">{getMonthLabel(parseInt(months))}</span>
            </div>
            <span className="text-telegram-hint">{price.toLocaleString()} {t('sum')}</span>
          </button>
        ))}
      </div>

      {/* Purchase Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        {!selectedMonths ? (
          <div className="space-y-3">
            <div className="text-center mb-4">
              <StarIcon color="blue" size={48} className="mx-auto mb-2" />
              <h3 className="font-semibold">{t('buyPremium')}</h3>
            </div>
            {Object.entries(premiumPrices).map(([months, price]) => (
              <button
                key={months}
                onClick={() => handleSelectMonths(parseInt(months))}
                className="list-item w-full"
              >
                <div className="flex items-center gap-3">
                  <StarIcon color="blue" size={24} />
                  <span>{getMonthLabel(parseInt(months))}</span>
                </div>
                <span className="text-telegram-hint">{price.toLocaleString()} {t('sum')}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <StarIcon color="blue" size={48} className="mx-auto mb-2" />
              <h3 className="font-semibold">Premium {getMonthLabel(selectedMonths)}</h3>
              <p className="text-telegram-hint">
                {premiumPrices[selectedMonths]?.toLocaleString()} {t('sum')}
              </p>
            </div>

            {/* For me / Gift toggle */}
            <div className="flex gap-2">
              <button
                onClick={() => setIsGift(false)}
                className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                  !isGift
                    ? 'bg-telegram-button text-telegram-buttonText'
                    : 'bg-telegram-bg text-telegram-text'
                }`}
              >
                {t('forMe')}
              </button>
              <button
                onClick={() => setIsGift(true)}
                className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                  isGift
                    ? 'bg-telegram-button text-telegram-buttonText'
                    : 'bg-telegram-bg text-telegram-text'
                }`}
              >
                {t('asGift')}
              </button>
            </div>

            {/* Recipient username input */}
            {isGift && (
              <input
                type="text"
                placeholder={t('enterUsername')}
                value={recipientUsername}
                onChange={(e) => setRecipientUsername(e.target.value)}
                className="w-full bg-telegram-bg rounded-xl px-4 py-3 text-telegram-text placeholder-telegram-hint outline-none focus:ring-2 focus:ring-telegram-button"
              />
            )}

            {/* Payment method indicator */}
            <div className="flex items-center justify-between py-3 px-4 bg-telegram-bg rounded-xl">
              <span className="text-telegram-hint">{t('paymentMethod')}</span>
              <span className="font-medium capitalize">{user?.paymentMethod || 'Payme'}</span>
            </div>

            {/* Purchase button */}
            <button
              onClick={handlePurchase}
              disabled={isLoading || (isGift && !recipientUsername)}
              className="btn-primary w-full disabled:opacity-50"
            >
              {isLoading ? t('loading') : t('pay')}
            </button>

            <button
              onClick={() => {
                setSelectedMonths(null);
                setIsGift(false);
                setRecipientUsername('');
              }}
              className="btn-secondary w-full"
            >
              {t('back')}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
