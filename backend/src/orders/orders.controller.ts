import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { OrdersService, STARS_PRICES, PREMIUM_PRICES } from './orders.service';

@ApiTags('Orders')
@Controller('api/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('prices')
  @ApiOperation({ summary: 'Get all prices' })
  getPrices() {
    return {
      stars: STARS_PRICES,
      premium: PREMIUM_PRICES,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create new order' })
  async createOrder(@Body() data: {
    userId: number;
    type: 'stars' | 'premium';
    quantity: number;
    paymentMethod: string;
    recipientId?: string;
    recipientUsername?: string;
  }) {
    return this.ordersService.createOrder({
      ...data,
      recipientId: data.recipientId ? BigInt(data.recipientId) : undefined,
    });
  }

  @Get(':orderId')
  @ApiOperation({ summary: 'Get order by ID' })
  async getOrder(@Param('orderId') orderId: string) {
    return this.ordersService.findByOrderId(orderId);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get user orders' })
  async getUserOrders(
    @Param('userId') userId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.ordersService.getUserOrders(
      parseInt(userId),
      parseInt(page),
      parseInt(limit),
    );
  }
}
