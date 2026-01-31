"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const orders_service_1 = require("../orders/orders.service");
let PaymentsService = class PaymentsService {
    constructor(configService, ordersService) {
        this.configService = configService;
        this.ordersService = ordersService;
    }
    generatePaymeUrl(orderId, amount) {
        const merchantId = this.configService.get('PAYME_MERCHANT_ID');
        const amountInTiyin = amount * 100;
        const params = Buffer.from(`m=${merchantId};ac.order_id=${orderId};a=${amountInTiyin}`).toString('base64');
        return `https://checkout.paycom.uz/${params}`;
    }
    generateClickUrl(orderId, amount) {
        const merchantId = this.configService.get('CLICK_MERCHANT_ID');
        const serviceId = this.configService.get('CLICK_SERVICE_ID');
        return `https://my.click.uz/services/pay?service_id=${serviceId}&merchant_id=${merchantId}&amount=${amount}&transaction_param=${orderId}`;
    }
    async handlePaymeCallback(data) {
        const secretKey = this.configService.get('PAYME_SECRET_KEY');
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
    async checkPerformTransaction(params) {
        const orderId = params.account?.order_id;
        const order = await this.ordersService.findByOrderId(orderId);
        if (!order) {
            return { error: { code: -31050, message: 'Order not found' } };
        }
        if (order.status !== 'pending') {
            return { error: { code: -31051, message: 'Order already processed' } };
        }
        const expectedAmount = order.amount * 100;
        if (params.amount !== expectedAmount) {
            return { error: { code: -31001, message: 'Invalid amount' } };
        }
        return { result: { allow: true } };
    }
    async createTransaction(params) {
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
    async performTransaction(params) {
        const orderId = params.account?.order_id || params.id;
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
    async cancelTransaction(params) {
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
    async checkTransaction(params) {
        const orderId = params.id;
        const order = await this.ordersService.findByOrderId(orderId);
        if (!order) {
            return { error: { code: -31050, message: 'Order not found' } };
        }
        const stateMap = {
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
    async handleClickPrepare(data) {
        const { click_trans_id, service_id, merchant_trans_id, amount, action, sign_time, sign_string, } = data;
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
    async handleClickComplete(data) {
        const { click_trans_id, service_id, merchant_trans_id, merchant_prepare_id, amount, action, error, sign_time, sign_string, } = data;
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
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        orders_service_1.OrdersService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map