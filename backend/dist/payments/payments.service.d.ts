import { ConfigService } from '@nestjs/config';
import { OrdersService } from '../orders/orders.service';
export declare class PaymentsService {
    private configService;
    private ordersService;
    constructor(configService: ConfigService, ordersService: OrdersService);
    generatePaymeUrl(orderId: string, amount: number): string;
    generateClickUrl(orderId: string, amount: number): string;
    handlePaymeCallback(data: any): Promise<any>;
    private checkPerformTransaction;
    private createTransaction;
    private performTransaction;
    private cancelTransaction;
    private checkTransaction;
    handleClickPrepare(data: any): Promise<any>;
    handleClickComplete(data: any): Promise<any>;
}
