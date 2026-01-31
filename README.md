# TezStar - Telegram Stars & Premium Bot

Telegram Stars va Premium sotish uchun to'liq bot tizimi. NestJS backend + React frontend (Telegram Mini App).

## 📁 Loyiha strukturasi

```
tg-market/
├── backend/                 # NestJS Backend
│   ├── prisma/             # Database schema
│   ├── src/
│   │   ├── admin/          # Admin panel API
│   │   ├── bot/            # Telegram bot logic
│   │   ├── i18n/           # Translations
│   │   ├── orders/         # Orders management
│   │   ├── payments/       # Payme & Click integration
│   │   ├── prisma/         # Database service
│   │   ├── users/          # User management
│   │   └── webapp/         # Mini App API
│   └── package.json
│
└── frontend/               # React Mini App
    ├── src/
    │   ├── components/     # UI components
    │   ├── pages/          # App pages
    │   ├── services/       # API services
    │   ├── store/          # Zustand state
    │   └── i18n.ts         # Translations
    └── package.json
```

## 🚀 O'rnatish

### Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run start:dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## ⚙️ Konfiguratsiya

### Backend `.env`

```env
BOT_TOKEN=your_bot_token_here
WEBAPP_URL=https://your-domain.com
ADMIN_IDS=123456789,987654321
DATABASE_URL="file:./dev.db"

# Payme
PAYME_MERCHANT_ID=your_merchant_id
PAYME_SECRET_KEY=your_secret_key

# Click
CLICK_MERCHANT_ID=your_merchant_id
CLICK_SERVICE_ID=your_service_id
CLICK_SECRET_KEY=your_secret_key
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:3000
```

## 📱 Funksiyalar

### Foydalanuvchilar uchun:
- ⭐ Telegram Stars sotib olish (50, 100, 250, 500, 1000)
- 💎 Telegram Premium sotib olish (1, 3, 6, 12 oy)
- 🎁 Do'stlarga sovg'a qilish
- 💳 Payme va Click orqali to'lash
- 👥 Referral tizimi
- 🌐 Ko'p tilli (O'zbek, English, Русский)

### Admin panel:
- 📊 Statistika
- 👥 Foydalanuvchilar ro'yxati
- 📦 Buyurtmalarni boshqarish
- 📢 Broadcast xabar yuborish
- ⚙️ Sozlamalar

## 🔗 API Endpoints

### WebApp API
- `GET /api/webapp/init` - Mini App initialization
- `PUT /api/webapp/user/language` - Update language
- `PUT /api/webapp/user/payment-method` - Update payment method
- `POST /api/webapp/orders` - Create order
- `GET /api/webapp/orders/:telegramId` - Get user orders
- `GET /api/webapp/referral/:telegramId` - Get referral info

### Admin API
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - Users list
- `GET /api/admin/orders` - Orders list
- `PUT /api/admin/orders/:orderId/status` - Update order status

### Payment Callbacks
- `POST /api/payments/payme/callback` - Payme callback
- `POST /api/payments/click/prepare` - Click prepare
- `POST /api/payments/click/complete` - Click complete

## 🤖 Bot komandalar

- `/start` - Botni ishga tushirish
- `/admin` - Admin panel (faqat adminlar uchun)
- `/broadcast <message>` - Xabar yuborish (faqat adminlar uchun)

## 📝 Referral bonuslar

- Premium xaridi uchun: +15 ⭐
- 100 Stars xaridi uchun: +5 ⭐
- 10 ta referraldan keyin shaxsiy havola olish imkoniyati

## 🛠️ Texnologiyalar

### Backend:
- NestJS
- Prisma (SQLite)
- Telegraf
- TypeScript

### Frontend:
- React 18
- Vite
- TailwindCSS
- Zustand
- i18next
- TypeScript

## 📄 Litsenziya

MIT
