import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';

@ApiTags('Payments')
@Controller('api/payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('payme')
  @ApiOperation({ summary: 'Generate Payme payment URL' })
  generatePaymeUrl(@Body() data: { orderId: string; amount: number }) {
    const url = this.paymentsService.generatePaymeUrl(data.orderId, data.amount);
    return { url };
  }

  @Post('click')
  @ApiOperation({ summary: 'Generate Click payment URL' })
  generateClickUrl(@Body() data: { orderId: string; amount: number }) {
    const url = this.paymentsService.generateClickUrl(data.orderId, data.amount);
    return { url };
  }

  // Payme callback endpoint
  @Post('payme/callback')
  @ApiOperation({ summary: 'Payme callback handler' })
  async handlePaymeCallback(@Body() data: any) {
    return this.paymentsService.handlePaymeCallback(data);
  }

  // Click prepare endpoint
  @Post('click/prepare')
  @ApiOperation({ summary: 'Click prepare handler' })
  async handleClickPrepare(@Body() data: any) {
    return this.paymentsService.handleClickPrepare(data);
  }

  // Click complete endpoint
  @Post('click/complete')
  @ApiOperation({ summary: 'Click complete handler' })
  async handleClickComplete(@Body() data: any) {
    return this.paymentsService.handleClickComplete(data);
  }
}
