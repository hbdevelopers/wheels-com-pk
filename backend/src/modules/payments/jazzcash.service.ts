// backend/src/modules/payments/jazzcash.service.ts
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

export interface JazzCashPaymentRequest {
  amount: number;
  orderId: string;
  description: string;
  customerPhone: string;
  customerEmail?: string;
  returnUrl: string;
  cancelUrl: string;
}

export interface JazzCashResponse {
  success: boolean;
  redirectUrl?: string;
  transactionId?: string;
  message: string;
  rawResponse?: any;
}

@Injectable()
export class JazzCashService {
  private readonly logger = new Logger(JazzCashService.name);
  private readonly merchantId: string;
  private readonly password: string;
  private readonly integrityKey: string;
  private readonly isProduction: boolean;

  constructor(private readonly config: ConfigService) {
    this.merchantId = config.get('JAZZCASH_MERCHANT_ID');
    this.password = config.get('JAZZCASH_PASSWORD');
    this.integrityKey = config.get('JAZZCASH_INTEGRITY_SALT');
    this.isProduction = config.get('JAZZCASH_ENV') === 'production';
  }

  private get baseUrl(): string {
    return this.isProduction
      ? 'https://payments.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform'
      : 'https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform';
  }

  private generateSecureHash(params: Record<string, string>): string {
    const sortedKeys = Object.keys(params).sort();
    const hashString = this.integrityKey + '&' + sortedKeys.map(k => params[k]).filter(Boolean).join('&');
    return crypto.createHmac('sha256', this.integrityKey).update(hashString).digest('hex');
  }

  async initiateWebPayment(req: JazzCashPaymentRequest): Promise<JazzCashResponse> {
    const now = new Date();
    const txnDateTime = this.formatDateTime(now);
    const expiryDateTime = this.formatDateTime(new Date(now.getTime() + 30 * 60 * 1000));
    const amountPaisa = Math.round(req.amount * 100).toString();

    const params: Record<string, string> = {
      pp_Version: '1.1', pp_TxnType: 'MWALLET', pp_Language: 'EN',
      pp_MerchantID: this.merchantId, pp_SubMerchantID: '', pp_Password: this.password,
      pp_BankID: 'TBANK', pp_ProductID: 'RETL',
      pp_TxnRefNo: `T${req.orderId.replace(/-/g, '').slice(0, 20)}`,
      pp_Amount: amountPaisa, pp_TxnCurrency: 'PKR', pp_TxnDateTime: txnDateTime,
      pp_BillReference: `wheels-${req.orderId.slice(0, 12)}`,
      pp_Description: req.description.slice(0, 100),
      pp_TxnExpiryDateTime: expiryDateTime, pp_ReturnURL: req.returnUrl,
      pp_SecureHash: '', ppmpf_1: req.customerPhone, ppmpf_2: '', ppmpf_3: '', ppmpf_4: '', ppmpf_5: '',
    };

    const { pp_SecureHash: _, ...hashParams } = params;
    params.pp_SecureHash = this.generateSecureHash(hashParams);

    return {
      success: true,
      redirectUrl: `${this.baseUrl}?${new URLSearchParams(params).toString()}`,
      transactionId: params.pp_TxnRefNo,
      message: 'Redirect user to JazzCash payment page',
    };
  }

  verifyCallback(callbackParams: Record<string, string>): { verified: boolean; success: boolean; transactionId: string; amount: number } {
    const { pp_SecureHash, pp_ResponseCode, pp_TxnRefNo, pp_Amount, ...rest } = callbackParams;
    const expectedHash = this.generateSecureHash(rest);

    if (expectedHash !== pp_SecureHash) {
      return { verified: false, success: false, transactionId: pp_TxnRefNo, amount: 0 };
    }

    return { verified: true, success: pp_ResponseCode === '000', transactionId: pp_TxnRefNo, amount: parseInt(pp_Amount || '0') / 100 };
  }

  private formatDateTime(date: Date): string {
    return date.toISOString().replace(/[-:T]/g, '').slice(0, 14);
  }
}
