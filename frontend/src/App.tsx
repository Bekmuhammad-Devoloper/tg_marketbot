import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from './store';
import { apiService } from './services/api';
import { Navigation } from './components/Navigation';
import { StarsPage } from './pages/StarsPage';
import { PremiumPage } from './pages/PremiumPage';
import { ReferralPage } from './pages/ReferralPage';
import { ProfilePage } from './pages/ProfilePage';
import ContestPage from './pages/ContestPage';
import BonusPage from './pages/BonusPage';
import GamesPage from './pages/GamesPage';

function App() {
  const { i18n } = useTranslation();
  const { 
    user, 
    setUser, 
    setReferralStats, 
    setPrices, 
    setIsLoading, 
    isLoading,
    activeTab,
    setActiveTab,
  } = useStore();

  useEffect(() => {
    const init = async () => {
      try {
        // Get Telegram WebApp instance
        const webApp = (window as any).Telegram?.WebApp;
        
        if (webApp) {
          webApp.ready();
          webApp.expand();
          webApp.enableClosingConfirmation();
        }

        // Check URL params for tab
        const urlParams = new URLSearchParams(window.location.search);
        const tab = urlParams.get('tab') as 'stars' | 'premium' | 'referral' | 'profile';
        if (tab) {
          setActiveTab(tab);
        }

        // Initialize with API
        const data = await apiService.init();
        
        if (data.user) {
          setUser(data.user);
          i18n.changeLanguage(data.user.languageCode);
        }
        
        if (data.referralStats) {
          setReferralStats(data.referralStats);
        }
        
        if (data.prices) {
          setPrices(data.prices);
        }
      } catch (error) {
        console.error('Init error:', error);
        // Set default prices for demo
        setPrices({
          stars: { 50: 8000, 100: 15000, 250: 35000, 500: 65000, 1000: 120000 },
          premium: { 1: 65000, 3: 180000, 6: 330000, 12: 600000 },
        });
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 animate-pulse-slow">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <polygon 
                points="50,5 61,40 97,40 68,62 79,97 50,75 21,97 32,62 3,40 39,40" 
                fill="#FFD700"
              />
            </svg>
          </div>
          <p className="text-telegram-hint">Loading...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'stars':
        return <StarsPage />;
      case 'premium':
        return <PremiumPage />;
      case 'referral':
        return <ReferralPage />;
      case 'profile':
        return <ProfilePage />;
      case 'contest':
        return <ContestPage />;
      case 'bonus':
        return <BonusPage />;
      case 'games':
        return <GamesPage />;
      default:
        return <StarsPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-telegram-bg/80 backdrop-blur-lg border-b border-white/5">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            {user?.firstName && (
              <div className="w-10 h-10 rounded-full bg-telegram-secondary flex items-center justify-center overflow-hidden">
                <span className="text-lg font-medium">
                  {user.firstName.charAt(0)}
                </span>
              </div>
            )}
          </div>
          
          {/* Tab Switcher */}
          <div className="flex bg-telegram-secondary rounded-full p-1">
            <button
              onClick={() => setActiveTab('stars')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeTab === 'stars'
                  ? 'bg-white text-black'
                  : 'text-telegram-text'
              }`}
            >
              Stars
            </button>
            <button
              onClick={() => setActiveTab('premium')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeTab === 'premium'
                  ? 'bg-white text-black'
                  : 'text-telegram-text'
              }`}
            >
              Premium
            </button>
          </div>

          {/* Language button */}
          <button 
            onClick={() => setActiveTab('profile')}
            className="w-10 h-10 rounded-full bg-telegram-button flex items-center justify-center"
          >
            🌐
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {renderPage()}
      </main>

      {/* Bottom Navigation */}
      <Navigation />
    </div>
  );
}

export default App;
