import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store';
import { apiService } from '../services/api';
import { Modal } from '../components/Modal';

// Modern SVG Icons
const GlobeIcon = () => (
  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
  </svg>
);

const CreditCardIcon = () => (
  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>
  </svg>
);

const ChatIcon = () => (
  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
  </svg>
);

const MegaphoneIcon = () => (
  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z"/>
  </svg>
);

const StarFilledIcon = () => (
  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
  </svg>
);

const UsersIcon = () => (
  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
  </svg>
);

const ChevronRightIcon = () => (
  <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
  </svg>
);

const languages = [
  { code: 'uz', name: "Uzbek", native: "O'zbek", flag: '🇺🇿' },
  { code: 'en', name: 'English', native: 'English', flag: '🇺🇸' },
  { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺' },
];

const paymentMethods = [
  { id: 'payme', name: 'Payme', color: 'from-cyan-400 to-cyan-600' },
  { id: 'click', name: 'Click', color: 'from-blue-500 to-blue-700' },
];

export function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user, referralStats, updateLanguage, updatePaymentMethod } = useStore();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(user?.languageCode || 'uz');
  const [selectedPayment, setSelectedPayment] = useState(user?.paymentMethod || 'payme');
  const [isLoading, setIsLoading] = useState(false);

  const handleLanguageChange = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      await apiService.updateLanguage(user.telegramId, selectedLanguage);
      updateLanguage(selectedLanguage);
      i18n.changeLanguage(selectedLanguage);
      localStorage.setItem('language', selectedLanguage);
      setShowLanguageModal(false);
    } catch (error) {
      console.error('Language update error:', error);
      // Still update locally even if API fails
      updateLanguage(selectedLanguage);
      i18n.changeLanguage(selectedLanguage);
      localStorage.setItem('language', selectedLanguage);
      setShowLanguageModal(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentChange = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      await apiService.updatePaymentMethod(user.telegramId, selectedPayment);
      updatePaymentMethod(selectedPayment);
      setShowPaymentModal(false);
    } catch (error) {
      console.error('Payment method update error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openTelegramLink = (username: string) => {
    const webApp = (window as any).Telegram?.WebApp;
    if (webApp) {
      webApp.openTelegramLink(`https://t.me/${username}`);
    } else {
      window.open(`https://t.me/${username}`, '_blank');
    }
  };

  const currentLanguage = languages.find(l => l.code === user?.languageCode) || languages[0];
  const currentPayment = paymentMethods.find(p => p.id === user?.paymentMethod) || paymentMethods[0];

  return (
    <div className="p-4 animate-fade-in">
      {/* Profile Header */}
      <div className="text-center mb-6">
        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-telegram-secondary overflow-hidden">
          {user?.firstName ? (
            <div className="w-full h-full flex items-center justify-center text-3xl font-bold">
              {user.firstName.charAt(0)}
            </div>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600" />
          )}
        </div>
        <h1 className="text-xl font-bold">{user?.firstName || 'User'}</h1>
        <p className="text-telegram-hint">@{user?.username || 'username'}</p>
      </div>

      {/* Settings List */}
      <div className="space-y-2 mb-6">
        {/* Language */}
        <button
          onClick={() => setShowLanguageModal(true)}
          className="list-item w-full"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <GlobeIcon />
            </div>
            <span className="font-medium">{t('language')}</span>
          </div>
          <div className="flex items-center gap-1 text-telegram-hint">
            <span>{currentLanguage.native}</span>
            <ChevronRightIcon />
          </div>
        </button>

        {/* Payment Method */}
        <button
          onClick={() => setShowPaymentModal(true)}
          className="list-item w-full"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <CreditCardIcon />
            </div>
            <span className="font-medium">{t('paymentMethod')}</span>
          </div>
          <div className="flex items-center gap-1 text-telegram-hint">
            <span>{currentPayment.name}</span>
            <ChevronRightIcon />
          </div>
        </button>

        {/* Support */}
        <button
          onClick={() => openTelegramLink('tezstar_supp')}
          className="list-item w-full"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30">
              <ChatIcon />
            </div>
            <span className="font-medium">{t('support')}</span>
          </div>
          <div className="flex items-center gap-1 text-telegram-hint">
            <span>@tezstar_supp</span>
            <ChevronRightIcon />
          </div>
        </button>

        {/* News Channel */}
        <button
          onClick={() => openTelegramLink('tezstar')}
          className="list-item w-full"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-lg shadow-red-500/30">
              <MegaphoneIcon />
            </div>
            <span className="font-medium">{t('newsChannel')}</span>
          </div>
          <div className="flex items-center gap-1 text-telegram-hint">
            <span>@tezstar</span>
            <ChevronRightIcon />
          </div>
        </button>
      </div>

      {/* Stats */}
      <div className="space-y-2">
        <button className="list-item w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
              <StarFilledIcon />
            </div>
            <span className="font-medium">{t('bonusStars')}</span>
          </div>
          <span className="text-telegram-hint font-semibold">{user?.bonusStars || 0} {t('yulduzlar')}</span>
        </button>

        <button className="list-item w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <UsersIcon />
            </div>
            <span className="font-medium">{t('friends')}</span>
          </div>
          <span className="text-telegram-hint font-semibold">{referralStats?.totalReferrals || 0}</span>
        </button>
      </div>

      {/* Bot link */}
      <div className="mt-6 text-center">
        <a 
          href="https://t.me/tezstar_bot"
          className="text-telegram-hint text-sm"
        >
          @tezstar_bot
        </a>
      </div>

      {/* Language Modal */}
      <Modal isOpen={showLanguageModal} onClose={() => setShowLanguageModal(false)}>
        <div className="text-center mb-6">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-xl">
            <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
            </svg>
          </div>
          <h3 className="text-lg font-bold">{t('selectLanguage')}</h3>
          <p className="text-telegram-hint text-sm">{t('selectLanguageDesc')}</p>
        </div>

        <div className="space-y-2 mb-6">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLanguage(lang.code)}
              className={`list-item w-full transition-all ${
                selectedLanguage === lang.code 
                  ? 'ring-2 ring-blue-500 bg-blue-500/10' 
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{lang.flag}</span>
                <div className="flex-1 text-left">
                  <p className="font-medium">{lang.native}</p>
                  <p className="text-telegram-hint text-sm">{lang.name}</p>
                </div>
                {selectedLanguage === lang.code && (
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={handleLanguageChange}
          disabled={isLoading}
          className="btn-primary w-full py-3 rounded-xl font-semibold"
        >
          {isLoading ? t('loading') : t('confirm')}
        </button>
      </Modal>

      {/* Payment Method Modal */}
      <Modal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)}>
        <div className="text-center mb-6">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-xl">
            <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>
            </svg>
          </div>
          <h3 className="text-lg font-bold">{t('selectPaymentMethod')}</h3>
          <p className="text-telegram-hint text-sm">{t('selectPaymentMethodDesc')}</p>
        </div>

        <div className="space-y-3 mb-6">
          {paymentMethods.map((method) => (
            <button
              key={method.id}
              onClick={() => setSelectedPayment(method.id)}
              className={`list-item w-full transition-all ${
                selectedPayment === method.id 
                  ? 'ring-2 ring-blue-500 bg-blue-500/10' 
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${method.color} flex items-center justify-center shadow-lg`}>
                  <span className="text-white font-bold text-lg">{method.name.charAt(0)}</span>
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-lg">{method.name}</p>
                  <p className="text-telegram-hint text-sm">
                    {method.id === 'payme' ? 'UzCard, Humo' : 'Visa, Mastercard, UzCard'}
                  </p>
                </div>
                {selectedPayment === method.id && (
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={handlePaymentChange}
          disabled={isLoading}
          className="btn-primary w-full py-3 rounded-xl font-semibold"
        >
          {isLoading ? t('loading') : t('save')}
        </button>
      </Modal>
    </div>
  );
}
