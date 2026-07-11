/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionType = 'send_money' | 'add_money' | 'recharge' | 'bank_transfer' | 'request_money' | 'merchant_pay' | 'cash_out';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  date: string;
  reference?: string;
  status: 'Completed' | 'Pending' | 'Failed';
  senderOrReceiver: string;
  phone: string;
  transactionId: string;
}

export interface Contact {
  name: string;
  phone: string;
  avatar?: string;
  initials: string;
  color: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  isRead: boolean;
}

export interface Voucher {
  id: string;
  merchantName: string;
  description: string;
  discount: string;
  code: string;
  category: string;
  bgColor: string;
}

export interface MoneyRequest {
  id: string;
  name: string;
  phone: string;
  amount: number;
  date: string;
  status: 'pending' | 'accepted' | 'declined';
}

export type Language = 'EN' | 'BN';

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  balance: number;
  merchantBalance: number;
  pin: string;
  avatar: string;
  isMerchant: boolean;
  merchantName?: string;
  merchantCategory?: string;
}
