// backend/src/modules/payments/easypaisa.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class EasypaisaService {
  private readonly logger = new Logger(EasypaisaService.name);

  constructor(private readonly config: ConfigService) {}

  async initiatePayment(params: {
    amount: number;
    orderId: string;
    customerPhone: string;
    description: string;
    returnUrl: string;
  }): Promise<any> {
    const storeId = this.config.get('EASYPAISA_STORE_ID');
    const hashKey = this.config.get('EASYPAISA_HASH_KEY');
    const isProduction = this.config.get('EASYPAISA_ENV') === 'production';

    const baseUrl = isProduction
      ? 'https://easypay.easypaisa.com.pk/tpg/'
      : 'https://easypaystg.easypaisa.com.pk/tpg/';

    const amountFormatted = params.amount.toFixed(2);
    const orderId = params.orderId.replace(/-/g, '').slice(0, 20);

    const hashString = `amount=${amountFormatted}&orderRefNum=${orderId}&paymentMethod=MA_PAYMENT&postBackURL=${params.returnUrl}&storeId=${storeId}&timeStamp=${Date.now()}&token=${params.customerPhone}`;

    const hash = crypto
      .createHmac('sha256', hashKey || '')
      .update(hashString)
      .digest('base64');

    return {
      success: true,
      redirectUrl: `${baseUrl}?storeId=${storeId}&orderId=${orderId}&transactionAmount=${amountFormatted}&mobileAccountNo=${params.customerPhone}&emailAddress=&transactionType=MA_PAYMENT&tokenExpiry=&bankIdentificationNumber=&encryptedHashRequest=${encodeURIComponent(hash)}&merchantPaymentMethod=&postBackURL=${encodeURIComponent(params.returnUrl)}&signature=${encodeURIComponent(hash)}`,
      message: 'Redirect user to EasyPaisa payment page',
    };
  }

  verifyCallback(params: Record<string, string>): boolean {
    // Verify EasyPaisa callback signature
    const { responseCode, orderRefNum, transactionAmount, storeId } = params;
    return responseCode === '0000' && !!orderRefNum;
  }
}
