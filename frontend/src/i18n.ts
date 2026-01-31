import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  uz: {
    translation: {
      // Navigation
      stars: 'Stars',
      premium: 'Premium',
      referral: 'Taklif qilish',
      profile: 'Profil',
      
      // Stars Page
      telegramStars: 'Telegram Yulduzlari',
      starsDescription: "O'zingiz yoki do'stlaringiz uchun Visa kartasiz Stars balansini to'ldiring.",
      buyStars: 'Stars sotib olish',
      
      // Premium Page
      telegramPremium: 'Telegram Premium',
      premiumDescription: "O'zingiz yoki do'stlaringiz uchun Visa kartasiz Telegram Premium obunasini xarid qiling.",
      buyPremium: 'Premium sotib olish',
      month: 'oy',
      months: 'oy',
      
      // Profile
      language: 'Til',
      paymentMethod: "To'lov usuli",
      support: 'Yordam',
      newsChannel: 'Yangiliklar kanali',
      bonusStars: 'Bonus Stars',
      friends: "Do'stlar",
      
      // Language Selection
      selectLanguage: 'Tilni tanlang',
      selectLanguageDesc: "Ilovada ishlatmoqchi bo'lgan tilni tanlang.",
      confirm: 'Tasdiqlash',
      
      // Payment Method
      selectPaymentMethod: "To'lov usulini tanlang",
      selectPaymentMethodDesc: 'Bu standart sifatida ishlatiladi',
      save: 'Saqlash',
      
      // Referral
      referralTitle: 'Referral dasturi',
      referralDescription: "Do'stlaringizni taklif qiling va ularning xaridlaridan Stars ishlang!",
      referralPremiumBonus: "Do'stingizning Premium xaridi uchun +{{amount}}",
      referralStarsBonus: "Do'stingizning 100 Stars xaridi uchun +{{amount}}",
      influencerNote: "10 ta muvaffaqiyatli taklifdan keyin shaxsiy referral havolasini olishlari mumkin.",
      inviteFriends: "Do'stlarni taklif qilish",
      getPersonalLink: 'Shaxsiy havolani olish',
      personalizedLink: 'Shaxsiylashtirilgan havola',
      personalizedLinkDesc: "O'zingizning shaxsiy havolangizni ochish uchun oddiy havoladan foydalanib, {{required}} ta faol do'stingizni taklif qiling.",
      inviteProgress: '{{current}}/{{required}} taklif qilindi',
      createCustomLink: 'Maxsus havola yarating',
      customLinkNote: "Shaxsiy havolasini o'zgartirish hozircha mavjud emas. Support orqali bo'ladi.",
      
      // Purchase
      forMe: "O'zim uchun",
      asGift: "Sovg'a sifatida",
      enterUsername: "Sovg'a oluvchining username'ini kiriting:",
      confirmPurchase: 'Xaridni tasdiqlang',
      pay: "To'lash",
      cancel: 'Bekor qilish',
      
      // Common
      back: 'Orqaga',
      new: 'YANGI',
      loading: 'Yuklanmoqda...',
      sum: "so'm",
      yulduzlar: 'Yulduzlar',
      
      // Contest
      contest: {
        title: 'Konkurslar',
        subtitle: "Qatnashing va sovrinlar yuting!",
        noActive: 'Hozircha faol konkurslar yo\'q',
        ended: 'Tugagan',
        join: 'Qatnashish',
        joined: 'Siz qatnashyapsiz!',
      },
      
      // Bonus
      bonus: {
        title: 'Bonuslar',
        daily: 'Kunlik bonus',
        claim: 'Olish',
        streak: 'Streak',
        vip: 'VIP Status',
        promo: 'Promo kod',
      },
      
      // Games  
      games: {
        title: "O'yinlar",
        spin: "G'ildirak",
        lottery: 'Lotereya',
        leaderboard: 'Top yutuvchilar',
      },
    },
  },
  en: {
    translation: {
      // Navigation
      stars: 'Stars',
      premium: 'Premium',
      referral: 'Invite',
      profile: 'Profile',
      
      // Stars Page
      telegramStars: 'Telegram Stars',
      starsDescription: 'Top up Stars balance for yourself or your friends without a Visa card.',
      buyStars: 'Buy Stars',
      
      // Premium Page
      telegramPremium: 'Telegram Premium',
      premiumDescription: 'Purchase Telegram Premium subscription for yourself or your friends without a Visa card.',
      buyPremium: 'Buy Premium',
      month: 'month',
      months: 'months',
      
      // Profile
      language: 'Language',
      paymentMethod: 'Payment Method',
      support: 'Support',
      newsChannel: 'News Channel',
      bonusStars: 'Bonus Stars',
      friends: 'Friends',
      
      // Language Selection
      selectLanguage: 'Select Language',
      selectLanguageDesc: 'Choose the language you want to use in the app.',
      confirm: 'Confirm',
      
      // Payment Method
      selectPaymentMethod: 'Select Payment Method',
      selectPaymentMethodDesc: 'This will be used as default',
      save: 'Save',
      
      // Referral
      referralTitle: 'Referral Program',
      referralDescription: 'Invite your friends and earn Stars from their purchases!',
      referralPremiumBonus: 'Get +{{amount}} for your friend\'s Premium purchase',
      referralStarsBonus: 'Get +{{amount}} for your friend\'s 100 Stars purchase',
      influencerNote: 'After 10 successful referrals, you can get a personalized referral link.',
      inviteFriends: 'Invite Friends',
      getPersonalLink: 'Get Personal Link',
      personalizedLink: 'Personalized Link',
      personalizedLinkDesc: 'Invite {{required}} active friends to unlock your personalized link.',
      inviteProgress: '{{current}}/{{required}} invited',
      createCustomLink: 'Create Custom Link',
      customLinkNote: 'Changing personalized link is not available yet. Contact support.',
      
      // Purchase
      forMe: 'For myself',
      asGift: 'As a gift',
      enterUsername: 'Enter recipient\'s username:',
      confirmPurchase: 'Confirm Purchase',
      pay: 'Pay',
      cancel: 'Cancel',
      
      // Common
      back: 'Back',
      new: 'NEW',
      loading: 'Loading...',
      sum: 'UZS',
      yulduzlar: 'Stars',
      
      // Contest
      contest: {
        title: 'Contests',
        subtitle: 'Participate and win prizes!',
        noActive: 'No active contests',
        ended: 'Ended',
        join: 'Join',
        joined: 'You are participating!',
      },
      
      // Bonus
      bonus: {
        title: 'Bonuses',
        daily: 'Daily bonus',
        claim: 'Claim',
        streak: 'Streak',
        vip: 'VIP Status',
        promo: 'Promo code',
      },
      
      // Games  
      games: {
        title: 'Games',
        spin: 'Spin Wheel',
        lottery: 'Lottery',
        leaderboard: 'Leaderboard',
      },
    },
  },
  ru: {
    translation: {
      // Navigation
      stars: 'Stars',
      premium: 'Premium',
      referral: 'Пригласить',
      profile: 'Профиль',
      
      // Stars Page
      telegramStars: 'Telegram Звёзды',
      starsDescription: 'Пополните баланс Stars для себя или друзей без карты Visa.',
      buyStars: 'Купить Stars',
      
      // Premium Page
      telegramPremium: 'Telegram Premium',
      premiumDescription: 'Приобретите подписку Telegram Premium для себя или друзей без карты Visa.',
      buyPremium: 'Купить Premium',
      month: 'месяц',
      months: 'месяцев',
      
      // Profile
      language: 'Язык',
      paymentMethod: 'Способ оплаты',
      support: 'Поддержка',
      newsChannel: 'Канал новостей',
      bonusStars: 'Бонусные Stars',
      friends: 'Друзья',
      
      // Language Selection
      selectLanguage: 'Выберите язык',
      selectLanguageDesc: 'Выберите язык, который хотите использовать.',
      confirm: 'Подтвердить',
      
      // Payment Method
      selectPaymentMethod: 'Выберите способ оплаты',
      selectPaymentMethodDesc: 'Будет использоваться по умолчанию',
      save: 'Сохранить',
      
      // Referral
      referralTitle: 'Реферальная программа',
      referralDescription: 'Приглашайте друзей и зарабатывайте Stars с их покупок!',
      referralPremiumBonus: 'Получите +{{amount}} за покупку Premium другом',
      referralStarsBonus: 'Получите +{{amount}} за покупку 100 Stars другом',
      influencerNote: 'После 10 успешных приглашений вы можете получить персональную ссылку.',
      inviteFriends: 'Пригласить друзей',
      getPersonalLink: 'Получить персональную ссылку',
      personalizedLink: 'Персональная ссылка',
      personalizedLinkDesc: 'Пригласите {{required}} активных друзей, чтобы разблокировать персональную ссылку.',
      inviteProgress: '{{current}}/{{required}} приглашено',
      createCustomLink: 'Создать свою ссылку',
      customLinkNote: 'Изменение персональной ссылки пока недоступно. Обратитесь в поддержку.',
      
      // Purchase
      forMe: 'Для себя',
      asGift: 'В подарок',
      enterUsername: 'Введите username получателя:',
      confirmPurchase: 'Подтвердите покупку',
      pay: 'Оплатить',
      cancel: 'Отмена',
      
      // Common
      back: 'Назад',
      new: 'НОВОЕ',
      loading: 'Загрузка...',
      sum: 'сум',
      yulduzlar: 'Звёзды',
      
      // Contest
      contest: {
        title: 'Конкурсы',
        subtitle: 'Участвуйте и выигрывайте призы!',
        noActive: 'Нет активных конкурсов',
        ended: 'Завершен',
        join: 'Участвовать',
        joined: 'Вы участвуете!',
      },
      
      // Bonus
      bonus: {
        title: 'Бонусы',
        daily: 'Ежедневный бонус',
        claim: 'Получить',
        streak: 'Серия',
        vip: 'VIP Статус',
        promo: 'Промокод',
      },
      
      // Games  
      games: {
        title: 'Игры',
        spin: 'Колесо',
        lottery: 'Лотерея',
        leaderboard: 'Топ игроков',
      },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'uz',
  fallbackLng: 'uz',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
