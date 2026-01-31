import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    generatePaymeUrl(data: {
        orderId: string;
        amount: number;
    }): {
        url: string;
    };
    generateClickUrl(data: {
        orderId: string;
        amount: number;
    }): {
        url: string;
    };
    handlePaymeCallback(data: any): Promise<any>;
    handleClickPrepare(data: any): Promise<any>;
    handleClickComplete(data: any): Promise<any>;
}
