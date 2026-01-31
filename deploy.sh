#!/bin/bash

# TezStar Bot Deployment Script
# Usage: ./deploy.sh [domain]

set -e

DOMAIN=${1:-"your-domain.com"}
PROJECT_DIR="/opt/tezstar"

echo "🚀 Starting TezStar deployment..."

# Update system
echo "📦 Updating system packages..."
apt update && apt upgrade -y

# Install Docker if not installed
if ! command -v docker &> /dev/null; then
    echo "🐳 Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
fi

# Install Docker Compose if not installed
if ! command -v docker-compose &> /dev/null; then
    echo "🐳 Installing Docker Compose..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
fi

# Create project directory
echo "📁 Creating project directory..."
mkdir -p $PROJECT_DIR
cd $PROJECT_DIR

# Copy project files (assuming they're already uploaded)
echo "📋 Project files should be in $PROJECT_DIR"

# Create .env file for production
echo "⚙️ Creating production environment file..."
cat > $PROJECT_DIR/backend/.env.production << EOF
# Bot Configuration
BOT_TOKEN=8525718747:AAEbg71rNdFq7uDnGUv48OFH27dHIoET4CE
WEBAPP_URL=https://$DOMAIN

# Admin Configuration
ADMIN_IDS=123456789

# Database
DATABASE_URL="file:./data/prod.db"

# Payment Configuration (Update with real values)
PAYME_MERCHANT_ID=your_payme_merchant_id
PAYME_SECRET_KEY=your_payme_secret_key
CLICK_MERCHANT_ID=your_click_merchant_id
CLICK_SERVICE_ID=your_click_service_id
CLICK_SECRET_KEY=your_click_secret_key

# Support
SUPPORT_USERNAME=tezstar_supp
NEWS_CHANNEL=tezstar

# Server
PORT=3000
NODE_ENV=production
EOF

# Create frontend .env
cat > $PROJECT_DIR/frontend/.env.production << EOF
VITE_API_URL=https://$DOMAIN
VITE_BOT_USERNAME=tezstar_bot
EOF

# Update nginx config with domain
sed -i "s/your-domain.com/$DOMAIN/g" $PROJECT_DIR/nginx/nginx.conf

# Create certbot directories
mkdir -p certbot/conf certbot/www

# Initial SSL certificate (Let's Encrypt)
echo "🔐 Setting up SSL certificate..."
docker run -it --rm \
    -v "$PROJECT_DIR/certbot/conf:/etc/letsencrypt" \
    -v "$PROJECT_DIR/certbot/www:/var/www/certbot" \
    certbot/certbot certonly --webroot \
    --webroot-path=/var/www/certbot \
    --email admin@$DOMAIN \
    --agree-tos \
    --no-eff-email \
    -d $DOMAIN

# Build and start containers
echo "🏗️ Building and starting containers..."
docker-compose up -d --build

# Wait for services to start
echo "⏳ Waiting for services to start..."
sleep 10

# Run database migrations
echo "🗄️ Running database migrations..."
docker-compose exec backend npx prisma db push

# Check status
echo "✅ Deployment complete!"
echo ""
echo "📊 Service Status:"
docker-compose ps
echo ""
echo "🌐 Your app is available at: https://$DOMAIN"
echo "📚 API docs: https://$DOMAIN/api/docs"
echo "🤖 Bot: @tezstar_bot"
echo ""
echo "📝 Useful commands:"
echo "  View logs: docker-compose logs -f"
echo "  Restart: docker-compose restart"
echo "  Stop: docker-compose down"
echo "  Update: git pull && docker-compose up -d --build"
