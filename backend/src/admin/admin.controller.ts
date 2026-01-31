import { Controller, Get, Post, Put, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from '../users/users.service';
import { OrdersService } from '../orders/orders.service';

@ApiTags('Admin')
@Controller('api/admin')
export class AdminController {
  constructor(
    private readonly usersService: UsersService,
    private readonly ordersService: OrdersService,
  ) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  async getStats() {
    const userStats = await this.usersService.getStatistics();
    const orderStats = await this.ordersService.getOrderStatistics();

    return {
      users: userStats,
      orders: orderStats,
    };
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users with pagination' })
  async getUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.usersService.getAllUsers(parseInt(page), parseInt(limit));
  }

  @Get('users/:telegramId')
  @ApiOperation({ summary: 'Get user details' })
  async getUser(@Param('telegramId') telegramId: string) {
    return this.usersService.findByTelegramId(BigInt(telegramId));
  }

  @Put('users/:telegramId/ban')
  @ApiOperation({ summary: 'Ban/unban user' })
  async banUser(
    @Param('telegramId') telegramId: string,
    @Body('ban') ban: boolean,
  ) {
    return this.usersService.banUser(BigInt(telegramId), ban);
  }

  @Get('orders')
  @ApiOperation({ summary: 'Get all orders with pagination' })
  async getOrders(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('status') status?: string,
  ) {
    return this.ordersService.getAllOrders(parseInt(page), parseInt(limit), status);
  }

  @Get('orders/:orderId')
  @ApiOperation({ summary: 'Get order details' })
  async getOrder(@Param('orderId') orderId: string) {
    return this.ordersService.findByOrderId(orderId);
  }

  @Put('orders/:orderId/status')
  @ApiOperation({ summary: 'Update order status' })
  async updateOrderStatus(
    @Param('orderId') orderId: string,
    @Body('status') status: string,
  ) {
    if (status === 'completed') {
      return this.ordersService.completeOrder(orderId);
    }
    return this.ordersService.updateOrderStatus(orderId, status);
  }
}
