# TezStar Bot - VPS Deployment Guide

## 🚀 Quick Deploy

### 1. VPS Requirements
- Ubuntu 20.04+ / Debian 11+
- Minimum 1GB RAM, 1 CPU
- Domain name pointing to VPS IP

### 2. Upload Files to VPS

```bash
# On your local machine
scp -r tg-market root@YOUR_VPS_IP:/opt/tezstar
```

Or use Git:
```bash
ssh root@YOUR_VPS_IP
cd /opt
git clone https://github.com/your-repo/tezstar.git
```

### 3. Configure Environment

```bash
cd /opt/tezstar

# Edit backend .env
nano backend/.env
```

Update these values:
```env
BOT_TOKEN=8525718747:AAEbg71rNdFq7uDnGUv48OFH27dHIoET4CE
WEBAPP_URL=https://your-domain.com
ADMIN_IDS=YOUR_TELEGRAM_ID
```

```bash
# Edit frontend .env
nano frontend/.env.production
```

```env
VITE_API_URL=https://your-domain.com
```

### 4. Run Deployment

```bash
chmod +x deploy.sh
./deploy.sh your-domain.com
```

---

## 📦 Manual Deployment (Without Docker)

### Install Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

### Install PM2
```bash
npm install -g pm2
```

### Backend Setup
```bash
cd /opt/tezstar/backend
npm install
npx prisma generate
npx prisma db push
npm run build
pm2 start dist/main.js --name tezstar-backend
```

### Frontend Build
```bash
cd /opt/tezstar/frontend
npm install
npm run build
```

### Nginx Setup
```bash
apt install nginx -y

# Copy nginx config
cp /opt/tezstar/nginx/nginx.conf /etc/nginx/sites-available/tezstar
ln -s /etc/nginx/sites-available/tezstar /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default

# Copy frontend build
cp -r /opt/tezstar/frontend/dist/* /var/www/html/

# Test and reload
nginx -t
systemctl reload nginx
```

### SSL Certificate
```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d your-domain.com
```

---

## 🔧 Configuration

### Bot Settings in BotFather

1. Open @BotFather
2. Select your bot
3. Menu Button → Set Menu Button URL: `https://your-domain.com`
4. Or use Web App button in commands

### Telegram Webapp Configuration

```
/setmenubutton
Bot: @tezstar_bot
URL: https://your-domain.com
Button text: Open App
```

---

## 📊 Monitoring

### View Logs
```bash
# Docker
docker-compose logs -f backend
docker-compose logs -f frontend

# PM2
pm2 logs tezstar-backend
```

### Check Status
```bash
# Docker
docker-compose ps

# PM2
pm2 status
```

### Restart Services
```bash
# Docker
docker-compose restart

# PM2
pm2 restart all
```

---

## 🔄 Updates

```bash
cd /opt/tezstar

# Pull latest changes
git pull

# Docker
docker-compose up -d --build

# Manual
cd backend && npm install && npm run build
pm2 restart tezstar-backend

cd ../frontend && npm install && npm run build
cp -r dist/* /var/www/html/
```

---

## 🛡️ Security

### Firewall
```bash
ufw allow 22
ufw allow 80
ufw allow 443
ufw enable
```

### Fail2ban
```bash
apt install fail2ban -y
systemctl enable fail2ban
```

---

## 🐛 Troubleshooting

### Bot not responding
```bash
# Check token
curl https://api.telegram.org/bot8525718747:AAEbg71rNdFq7uDnGUv48OFH27dHIoET4CE/getMe

# Check backend logs
docker-compose logs backend
```

### Database issues
```bash
# Reset database
docker-compose exec backend npx prisma db push --force-reset
```

### SSL issues
```bash
# Renew certificate
certbot renew --dry-run
```

---

## 📞 Support

- Telegram: @tezstar_supp
- Channel: @tezstar
