import { Update, Start, Ctx, On, Action, Command } from 'nestjs-telegraf';
import { Context, Markup } from 'telegraf';
import { UsersService } from '../users/users.service';
import { OrdersService, STARS_PRICES, PREMIUM_PRICES } from '../orders/orders.service';
import { PaymentsService } from '../payments/payments.service';
import { t, Language } from '../i18n/translations';
import { ConfigService } from '@nestjs/config';

interface TelegrafContext extends Context {
  session?: any;
  match?: RegExpMatchArray;
}

@Update()
export class BotUpdate {
  private adminIds: number[];
  private webappUrl: string;

  constructor(
    private usersService: UsersService,
    private ordersService: OrdersService,
    private paymentsService: PaymentsService,
    private configService: ConfigService,
  ) {
    this.adminIds = (this.configService.get('ADMIN_IDS') || '')
      .split(',')
      .map((id: string) => parseInt(id.trim()))
      .filter((id: number) => !isNaN(id));
    this.webappUrl = this.configService.get('WEBAPP_URL') || '';
  }

  @Start()
  async onStart(@Ctx() ctx: TelegrafContext) {
    const from = ctx.from;
    if (!from) return;

    // Check for referral code in start parameter
    const startPayload = (ctx as any).startPayload;
    
    const user = await this.usersService.findOrCreate(BigInt(from.id), {
      username: from.username,
      firstName: from.first_name,
      lastName: from.last_name,
      languageCode: from.language_code,
      referralCode: startPayload,
    });

    const lang = (user.languageCode || 'uz') as Language;
    const name = from.first_name || from.username || 'User';

    // Send main menu with webapp button
    await ctx.reply(
      t(lang, 'welcome', { name }),
      Markup.keyboard([
        [
          Markup.button.webApp(t(lang, 'stars'), `${this.webappUrl}?tab=stars`),
          Markup.button.webApp(t(lang, 'premium'), `${this.webappUrl}?tab=premium`),
        ],
        [
          Markup.button.webApp(t(lang, 'referral'), `${this.webappUrl}?tab=referral`),
          Markup.button.webApp(t(lang, 'profile'), `${this.webappUrl}?tab=profile`),
        ],
      ]).resize(),
    );
  }

  @Command('admin')
  async onAdmin(@Ctx() ctx: TelegrafContext) {
    const from = ctx.from;
    if (!from || !this.adminIds.includes(from.id)) {
      return ctx.reply('❌ Access denied');
    }

    const stats = await this.usersService.getStatistics();
    const orderStats = await this.ordersService.getOrderStatistics();

    await ctx.reply(
      `🔐 *Admin Panel*\n\n` +
      `👥 *Foydalanuvchilar:*\n` +
      `  ├ Jami: ${stats.totalUsers}\n` +
      `  └ Bugun: ${stats.todayUsers}\n\n` +
      `📦 *Buyurtmalar:*\n` +
      `  ├ Jami: ${orderStats.totalOrders}\n` +
      `  ├ Bugun: ${orderStats.todayOrders}\n` +
      `  ├ Kutilmoqda: ${orderStats.pendingOrders}\n` +
      `  └ Bajarilgan: ${orderStats.completedOrders}\n\n` +
      `💰 *Daromad:*\n` +
      `  ├ Jami: ${orderStats.totalRevenue.toLocaleString()} so'm\n` +
      `  └ Bugun: ${orderStats.todayRevenue.toLocaleString()} so'm`,
      {
        parse_mode: 'Markdown',
        ...Markup.inlineKeyboard([
          [
            Markup.button.callback('👥 Foydalanuvchilar', 'admin_users'),
            Markup.button.callback('📦 Buyurtmalar', 'admin_orders'),
          ],
          [
            Markup.button.callback('📢 Xabar yuborish', 'admin_broadcast'),
            Markup.button.callback('⚙️ Sozlamalar', 'admin_settings'),
          ],
        ]),
      },
    );
  }

  @Action('admin_users')
  async onAdminUsers(@Ctx() ctx: TelegrafContext) {
    const from = ctx.from;
    if (!from || !this.adminIds.includes(from.id)) return;

    const { users, total, page, totalPages } = await this.usersService.getAllUsers(1, 10);

    let message = `👥 *Foydalanuvchilar* (${total} ta)\n\n`;
    
    users.forEach((user, index) => {
      message += `${index + 1}. ${user.firstName || 'No name'} (@${user.username || 'N/A'})\n`;
      message += `   ID: \`${user.telegramId}\`\n`;
      message += `   Referrallar: ${user.referrals?.length || 0}\n\n`;
    });

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([
        [
          Markup.button.callback('⬅️ Orqaga', 'admin_back'),
        ],
      ]),
    });
  }

  @Action('admin_orders')
  async onAdminOrders(@Ctx() ctx: TelegrafContext) {
    const from = ctx.from;
    if (!from || !this.adminIds.includes(from.id)) return;

    const { orders, total } = await this.ordersService.getAllOrders(1, 10);

    let message = `📦 *Buyurtmalar* (${total} ta)\n\n`;
    
    orders.forEach((order, index) => {
      const statusEmoji = {
        pending: '⏳',
        processing: '🔄',
        completed: '✅',
        cancelled: '❌',
      }[order.status] || '❓';

      message += `${index + 1}. ${statusEmoji} #${order.orderId}\n`;
      message += `   ${order.type === 'stars' ? '⭐' : '💎'} ${order.quantity} ${order.type}\n`;
      message += `   💰 ${order.amount.toLocaleString()} so'm\n`;
      message += `   📅 ${order.createdAt.toLocaleDateString()}\n\n`;
    });

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([
        [
          Markup.button.callback('⏳ Kutilmoqda', 'admin_orders_pending'),
          Markup.button.callback('✅ Bajarilgan', 'admin_orders_completed'),
        ],
        [
          Markup.button.callback('⬅️ Orqaga', 'admin_back'),
        ],
      ]),
    });
  }

  @Action('admin_broadcast')
  async onAdminBroadcast(@Ctx() ctx: TelegrafContext) {
    const from = ctx.from;
    if (!from || !this.adminIds.includes(from.id)) return;

    await ctx.editMessageText(
      '📢 *Xabar yuborish*\n\nBarcha foydalanuvchilarga xabar yuborish uchun quyidagi formatda yozing:\n\n`/broadcast Sizning xabaringiz`',
      {
        parse_mode: 'Markdown',
        ...Markup.inlineKeyboard([
          [Markup.button.callback('⬅️ Orqaga', 'admin_back')],
        ]),
      },
    );
  }

  @Action('admin_back')
  async onAdminBack(@Ctx() ctx: TelegrafContext) {
    await ctx.deleteMessage();
    await this.onAdmin(ctx);
  }

  @Command('broadcast')
  async onBroadcast(@Ctx() ctx: TelegrafContext) {
    const from = ctx.from;
    if (!from || !this.adminIds.includes(from.id)) {
      return;
    }

    const message = (ctx.message as any)?.text?.replace('/broadcast ', '');
    if (!message || message === '/broadcast') {
      return ctx.reply('❌ Xabar matni kiritilmadi');
    }

    const { users } = await this.usersService.getAllUsers(1, 10000);
    let sent = 0;
    let failed = 0;

    for (const user of users) {
      try {
        await ctx.telegram.sendMessage(user.telegramId.toString(), message);
        sent++;
      } catch {
        failed++;
      }
    }

    await ctx.reply(`✅ Xabar yuborildi\n\n📤 Yuborildi: ${sent}\n❌ Xato: ${failed}`);
  }

  @On('web_app_data')
  async onWebAppData(@Ctx() ctx: TelegrafContext) {
    const data = (ctx as any).webAppData?.data;
    if (!data) return;

    try {
      const parsed = JSON.parse(data.text());
      
      // Handle different webapp actions
      switch (parsed.action) {
        case 'create_order':
          await this.handleCreateOrder(ctx, parsed);
          break;
        case 'update_language':
          await this.handleUpdateLanguage(ctx, parsed);
          break;
        case 'update_payment_method':
          await this.handleUpdatePaymentMethod(ctx, parsed);
          break;
      }
    } catch (error) {
      console.error('WebApp data error:', error);
    }
  }

  private async handleCreateOrder(ctx: TelegrafContext, data: any) {
    const from = ctx.from;
    if (!from) return;

    const user = await this.usersService.findByTelegramId(BigInt(from.id));
    if (!user) return;

    const order = await this.ordersService.createOrder({
      userId: user.id,
      type: data.type,
      quantity: data.quantity,
      paymentMethod: data.paymentMethod,
      recipientId: data.recipientId ? BigInt(data.recipientId) : undefined,
      recipientUsername: data.recipientUsername,
    });

    // Generate payment URL
    const paymentUrl = data.paymentMethod === 'payme'
      ? this.paymentsService.generatePaymeUrl(order.orderId, order.amount)
      : this.paymentsService.generateClickUrl(order.orderId, order.amount);

    const lang = (user.languageCode || 'uz') as Language;
    
    await ctx.reply(
      `${t(lang, 'confirmPurchase', {
        product: `${order.quantity} ${order.type === 'stars' ? 'Stars' : 'oy Premium'}`,
        price: order.amount.toLocaleString(),
        method: order.paymentMethod === 'payme' ? 'Payme' : 'Click',
      })}`,
      Markup.inlineKeyboard([
        [Markup.button.url(t(lang, 'pay'), paymentUrl)],
        [Markup.button.callback(t(lang, 'cancel'), `cancel_order_${order.orderId}`)],
      ]),
    );
  }

  private async handleUpdateLanguage(ctx: TelegrafContext, data: any) {
    const from = ctx.from;
    if (!from) return;

    await this.usersService.updateLanguage(BigInt(from.id), data.language);
    
    const lang = data.language as Language;
    await ctx.reply(`✅ ${t(lang, 'confirm')}`);
  }

  private async handleUpdatePaymentMethod(ctx: TelegrafContext, data: any) {
    const from = ctx.from;
    if (!from) return;

    await this.usersService.updatePaymentMethod(BigInt(from.id), data.paymentMethod);
    
    const user = await this.usersService.findByTelegramId(BigInt(from.id));
    const lang = (user?.languageCode || 'uz') as Language;
    await ctx.reply(`✅ ${t(lang, 'save')}`);
  }

  @Action(/cancel_order_(.+)/)
  async onCancelOrder(@Ctx() ctx: TelegrafContext) {
    const orderId = ctx.match?.[1];
    if (!orderId) return;

    await this.ordersService.updateOrderStatus(orderId, 'cancelled');
    
    const from = ctx.from;
    if (!from) return;

    const user = await this.usersService.findByTelegramId(BigInt(from.id));
    const lang = (user?.languageCode || 'uz') as Language;

    await ctx.editMessageText(`❌ Buyurtma bekor qilindi`);
  }
}
