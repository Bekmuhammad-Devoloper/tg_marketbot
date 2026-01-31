"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LotteryModule = void 0;
const common_1 = require("@nestjs/common");
const lottery_service_1 = require("./lottery.service");
const lottery_controller_1 = require("./lottery.controller");
let LotteryModule = class LotteryModule {
};
exports.LotteryModule = LotteryModule;
exports.LotteryModule = LotteryModule = __decorate([
    (0, common_1.Module)({
        providers: [lottery_service_1.LotteryService],
        controllers: [lottery_controller_1.LotteryController],
        exports: [lottery_service_1.LotteryService],
    })
], LotteryModule);
//# sourceMappingURL=lottery.module.js.map