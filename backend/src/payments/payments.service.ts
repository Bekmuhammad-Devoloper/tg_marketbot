import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrdersService } from '../orders/orders.service';
import * as crypto from 'crypto';

@Injectable()
export class PaymentsService {
  constructor(
    private configService: ConfigService,
    private ordersService: OrdersService,
  ) {}

  // Generate Payme payment URL
  generatePaymeUrl(orderId: string, amount: number): string {
    const merchantId = this.configService.get('PAYME_MERCHANT_ID');
    // Amount in tiyin (1 UZS = 100 tiyin)
    const amountInTiyin = amount * 100;
    
    const params = Buffer.from(
      `m=${merchantId};ac.order_id=${orderId};a=${amountInTiyin}`
    ).toString('base64');

    return `https://checkout.paycom.uz/${params}`;
  }

  // Generate Click payment URL
  generateClickUrl(orderId: string, amount: number): string {
    const merchantId = this.configService.get('CLICK_MERCHANT_ID');
    const serviceId = this.configService.get('CLICK_SERVICE_ID');

    return `https://my.click.uz/services/pay?service_id=${serviceId}&merchant_id=${merchantId}&amount=${amount}&transaction_param=${orderId}`;
  }

  // Verify Payme callback
  async handlePaymeCallback(data: any): Promise<any> {
    const secretKey = this.configService.get('PAYME_SECRET_KEY');
    
    // Basic auth check would be here
    const { method, params } = data;

    switch (method) {
      case 'CheckPerformTransaction':
        return this.checkPerformTransaction(params);
      case 'CreateTransaction':
        return this.createTransaction(params);
      case 'PerformTransaction':
        return this.performTransaction(params);
      case 'CancelTransaction':
        return this.cancelTransaction(params);
      case 'CheckTransaction':
        return this.checkTransaction(params);
      default:
        return { error: { code: -32601, message: 'Method not found' } };
    }
  }

  private async checkPerformTransaction(params: any) {
    const orderId = params.account?.order_id;
    const order = await this.ordersService.findByOrderId(orderId);

    if (!order) {
      return { error: { code: -31050, message: 'Order not found' } };
    }

    if (order.status !== 'pending') {
      return { error: { code: -31051, message: 'Order already processed' } };
    }

    const expectedAmount = order.amount * 100; // Convert to tiyin
    if (params.amount !== expectedAmount) {
      return { error: { code: -31001, message: 'Invalid amount' } };
    }

    return { result: { allow: true } };
  }

  private async createTransaction(params: any) {
    const orderId = params.account?.order_id;
    const order = await this.ordersService.findByOrderId(orderId);

    if (!order) {
      return { error: { code: -31050, message: 'Order not found' } };
    }

    await this.ordersService.updateOrderStatus(orderId, 'processing', params.id);

    return {
      result: {
        create_time: Date.now(),
        transaction: order.id.toString(),
        state: 1,
      },
    };
  }

  private async performTransaction(params: any) {
    const orderId = params.account?.order_id || params.id;
    
    // Find order by payment ID or order ID
    let order = await this.ordersService.findByOrderId(orderId);
    
    if (!order) {
      return { error: { code: -31050, message: 'Order not found' } };
    }

    order = await this.ordersService.completeOrder(order.orderId);

    return {
      result: {
        perform_time: Date.now(),
        transaction: order.id.toString(),
        state: 2,
      },
    };
  }

  private async cancelTransaction(params: any) {
    const orderId = params.account?.order_id || params.id;
    const order = await this.ordersService.findByOrderId(orderId);

    if (!order) {
      return { error: { code: -31050, message: 'Order not found' } };
    }

    await this.ordersService.updateOrderStatus(order.orderId, 'cancelled');

    return {
      result: {
        cancel_time: Date.now(),
        transaction: order.id.toString(),
        state: -1,
      },
    };
  }

  private async checkTransaction(params: any) {
    const orderId = params.id;
    const order = await this.ordersService.findByOrderId(orderId);

    if (!order) {
      return { error: { code: -31050, message: 'Order not found' } };
    }

    const stateMap: Record<string, number> = {
      pending: 1,
      processing: 1,
      completed: 2,
      cancelled: -1,
    };

    return {
      result: {
        create_time: order.createdAt.getTime(),
        perform_time: order.status === 'completed' ? order.updatedAt.getTime() : 0,
        cancel_time: order.status === 'cancelled' ? order.updatedAt.getTime() : 0,
        transaction: order.id.toString(),
        state: stateMap[order.status] || 1,
      },
    };
  }

  // Handle Click callback
  async handleClickPrepare(data: any): Promise<any> {
    const {
      click_trans_id,
      service_id,
      merchant_trans_id,
      amount,
      action,
      sign_time,
      sign_string,
    } = data;

    const order = await this.ordersService.findByOrderId(merchant_trans_id);

    if (!order) {
      return {
        error: -5,
        error_note: 'Order not found',
      };
    }

    if (order.status !== 'pending') {
      return {
        error: -4,
        error_note: 'Already paid',
      };
    }

    if (parseInt(amount) !== order.amount) {
      return {
        error: -2,
        error_note: 'Invalid amount',
      };
    }

    return {
      click_trans_id,
      merchant_trans_id,
      merchant_prepare_id: order.id,
      error: 0,
      error_note: 'Success',
    };
  }

  async handleClickComplete(data: any): Promise<any> {
    const {
      click_trans_id,
      service_id,
      merchant_trans_id,
      merchant_prepare_id,
      amount,
      action,
      error,
      sign_time,
      sign_string,
    } = data;

    const order = await this.ordersService.findByOrderId(merchant_trans_id);

    if (!order) {
      return {
        error: -5,
        error_note: 'Order not found',
      };
    }

    if (error < 0) {
      await this.ordersService.updateOrderStatus(order.orderId, 'cancelled');
      return {
        error: -9,
        error_note: 'Transaction cancelled',
      };
    }

    await this.ordersService.completeOrder(order.orderId);

    return {
      click_trans_id,
      merchant_trans_id,
      merchant_confirm_id: order.id,
      error: 0,
      error_note: 'Success',
    };
  }
}
