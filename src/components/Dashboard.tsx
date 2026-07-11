/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  PlusCircle,
  PhoneCall,
  Landmark,
  HandCoins,
  Store,
  ChevronRight,
  History,
  QrCode,
  Gift,
  Search,
  Bell,
  Sparkles,
  Zap,
  BookOpen,
  Receipt,
  PiggyBank,
  CircleDollarSign,
  ShieldCheck,
  FileCheck,
  Car,
  Pencil,
  Copy,
  Check
} from 'lucide-react';
import { UserProfile, Language, Transaction, Voucher, MoneyRequest } from '../types';
import { MOCK_VOUCHERS } from '../data/mockData';

interface DashboardProps {
  profile: UserProfile;
  lang: Language;
  transactions: Transaction[];
  moneyRequests: MoneyRequest[];
  onOpenService: (service: string, prefillPhone?: string, prefillAmount?: number) => void;
  onOpenVoucher: (voucher: Voucher) => void;
  onAcceptRequest: (reqId: string, amount: number, senderName: string) => void;
  onDeclineRequest: (reqId: string) => void;
  onOpenTransactionDetails: (tx: Transaction) => void;
  onOpenEditProfile: () => void;
}

export default function Dashboard({
  profile,
  lang,
  transactions,
  moneyRequests,
  onOpenService,
  onOpenVoucher,
  onAcceptRequest,
  onDeclineRequest,
  onOpenTransactionDetails,
  onOpenEditProfile
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTxFilter, setSelectedTxFilter] = useState<'all' | 'send' | 'add' | 'recharge' | 'merchant' | 'bank'>('all');
  const [copied, setCopied] = useState(false);
  const [currency, setCurrency] = useState<'BDT' | 'USD'>('BDT');

  const isBN = lang === 'BN';

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(profile.phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Language Dictionaries
  const labelDict = {
    all: isBN ? 'সব' : 'All',
    send: isBN ? 'সেন্ড মানি' : 'Send',
    add: isBN ? 'অ্যাড মানি' : 'Add Wallet',
    recharge: isBN ? 'রিচার্জ' : 'Recharge',
    merchant: isBN ? 'মার্চেন্ট' : 'Merchant',
    bank: isBN ? 'ব্যাংক' : 'Bank',
    searchPlaceholder: isBN 
      ? 'লেনদেন আইডি, ফোন নম্বর বা প্রাপকের নাম দিয়ে খুঁজুন...' 
      : 'Search transactions by ID, number, or name...',
    transfers: isBN ? 'ট্যান্সফার সমূহ (Transfers)' : 'Transfers',
    payments: isBN ? 'পেমেন্ট সমূহ (Payments)' : 'Payments',
    financial: isBN ? 'আর্থিক সেবা সমূহ (Financial Services)' : 'Financial Services',
    others: isBN ? 'অন্যান্য সেবা সমূহ (Other Services)' : 'Other Services',
    ledgerTitle: isBN ? 'লেনদেনের বিবরণী (Transaction Ledger)' : 'Transaction Ledger',
    ledgerSubtitle: isBN ? 'আপনার সুরক্ষিত ডিজিটাল ওয়ালেট লেজার' : 'Your secured digital wallet statement',
    noTx: isBN ? 'কোনো লেনদেন পাওয়া যায়নি।' : 'No transactions found on ledger statement.',
    vouchersTitle: isBN ? 'ডিসকাউন্ট কুপন ও ভাউচার' : 'Special Offers & Vouchers',
    vouchersSubtitle: isBN ? 'GHASH পার্টনার ডিসকাউন্ট ক্যাম্পেইন সমূহ' : 'GHASH Partner discount vouchers',
    cashback: isBN ? 'ক্যাশব্যাক' : 'Cashback',
    rechargeOwn: isBN ? 'জাস্ট ১ ক্লিকে নিজের মোবাইল রিচার্জ করুন' : 'Recharge your own mobile number in just 1 click'
  };

  // Filtered transactions
  const filteredTxs = transactions.filter(tx => {
    const matchesSearch = tx.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tx.senderOrReceiver.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tx.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tx.phone.includes(searchQuery);
    
    if (!matchesSearch) return false;

    if (selectedTxFilter === 'all') return true;
    if (selectedTxFilter === 'send') return tx.type === 'send_money';
    if (selectedTxFilter === 'add') return tx.type === 'add_money';
    if (selectedTxFilter === 'recharge') return tx.type === 'recharge';
    if (selectedTxFilter === 'merchant') return tx.type === 'merchant_pay';
    if (selectedTxFilter === 'bank') return tx.type === 'bank_transfer' || (tx.type === 'add_money' && tx.senderOrReceiver.toLowerCase().includes('bank'));
    return true;
  });

  // Services defined structured following the bkash application layout
  const transfersList = [
    { id: 'send_money', label: isBN ? 'সেন্ড মানি' : 'Send Money', icon: Send, iconColor: 'text-orange-600', bgCircle: 'bg-orange-50' },
    { id: 'add_money', label: isBN ? 'ডিপোজিট' : 'Deposit', icon: PlusCircle, iconColor: 'text-amber-600', bgCircle: 'bg-amber-50' },
    { id: 'recharge', label: isBN ? 'মোবাইল রিচার্জ' : 'Mobile Recharge', icon: PhoneCall, iconColor: 'text-orange-500', bgCircle: 'bg-orange-50' },
    { id: 'bank_transfer', label: isBN ? 'GHASH টু BDT' : 'GHASH TO BDT', icon: Landmark, iconColor: 'text-amber-600', bgCircle: 'bg-amber-50' },
    { id: 'request_money', label: isBN ? 'রিকোয়েস্ট মানি' : 'Request Money', icon: HandCoins, iconColor: 'text-orange-600', bgCircle: 'bg-orange-50' }
  ];

  const paymentsList = [
    { id: 'pay_bill', label: isBN ? 'পে বিল' : 'Pay Bill', icon: Zap, iconColor: 'text-orange-500', bgCircle: 'bg-orange-50' },
    { id: 'recharge_plan', label: isBN ? 'রিচার্জ প্ল্যান' : 'Recharge Plan', icon: FileCheck, iconColor: 'text-amber-600', bgCircle: 'bg-amber-50' },
    { id: 'education_fee', label: isBN ? 'এডুকেশন ফি' : 'Education Fee', icon: BookOpen, iconColor: 'text-orange-600', bgCircle: 'bg-orange-50' },
    { id: 'toll_pay', label: isBN ? 'টোল ট্যাক্স' : 'Toll', icon: Car, iconColor: 'text-amber-600', bgCircle: 'bg-amber-100/40' },
    { id: 'merchant_pay', label: isBN ? 'মেক পেমেন্ট' : 'Make Payment', icon: Store, iconColor: 'text-orange-600', bgCircle: 'bg-orange-50' }
  ];

  const financialList = [
    { id: 'savings', label: isBN ? 'সেভিংস' : 'Savings', icon: PiggyBank, iconColor: 'text-amber-600', bgCircle: 'bg-amber-50' },
    { id: 'loan', label: isBN ? 'লোন' : 'Loan', icon: CircleDollarSign, iconColor: 'text-orange-600', bgCircle: 'bg-orange-50' },
    { id: 'insurance', label: isBN ? 'ইন্স্যুরেন্স' : 'Insurance', icon: ShieldCheck, iconColor: 'text-amber-600', bgCircle: 'bg-amber-50' },
    { id: 'insurance_plan', label: isBN ? 'বীমা পলিসি' : 'Insurance Plan', icon: Receipt, iconColor: 'text-orange-500', bgCircle: 'bg-orange-50' }
  ];

  const handleTileClick = (id: string) => {
    if (id === 'send_money' || id === 'recharge' || id === 'request_money' || id === 'merchant_pay' || id === 'bank_transfer') {
      onOpenService(id);
    } else if (id === 'add_money') {
      onOpenService('add_money');
    } else {
      // Simulate click for unsupported interactive premium features nicely with Toast
      onOpenService('send_money');
    }
  };

  return (
    <div className="space-y-6">

      {/* Premium Orange & Amber Gradient Balance & Info Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-400 via-orange-100/90 to-white dark:from-stone-900 dark:via-orange-950/40 dark:to-stone-950 border border-orange-200/50 dark:border-stone-850 rounded-[24px] p-6 md:p-8 shadow-md hover:shadow-lg transition-all duration-300 text-stone-900 dark:text-stone-100">
        {/* Decorative ambient glowing backdrops for high fidelity */}
        <div className="absolute -right-8 -bottom-8 h-40 w-40 bg-orange-400/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-8 -top-8 h-36 w-36 bg-amber-400/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/4 top-1/4 h-24 w-24 bg-white/50 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          
          {/* Left Block: Profile name, phone, and balance */}
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-xl md:text-2xl font-black text-orange-950/80 dark:text-stone-100 font-display tracking-tight leading-none uppercase drop-shadow-xs">
                {profile.name}
              </h3>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] md:text-xs font-bold text-orange-900/70 dark:text-orange-200/70 tracking-widest font-mono">
                  {isBN ? 'হিসাব নম্বর: ' : 'ACCOUNT: '}
                </span>
                <span className="text-[11px] md:text-xs font-mono text-orange-950 dark:text-stone-200 font-black select-all">{profile.phone}</span>
                <button
                  onClick={handleCopyAccount}
                  className="inline-flex items-center gap-1 bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-700 text-orange-950 dark:text-stone-200 border border-orange-200 dark:border-stone-700 rounded px-1.5 py-0.5 text-[8px] font-sans font-black transition-all active:scale-90 cursor-pointer shadow-3xs"
                  title={isBN ? 'কপি করুন' : 'Copy account number'}
                >
                  {copied ? (
                    <>
                      <Check size={9} className="text-black" />
                      <span className="text-black font-extrabold text-[8px]">{isBN ? 'কপি হয়েছে' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={9} className="text-black" />
                      <span className="text-black font-extrabold text-[8px]">{isBN ? 'কপি' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
 
            <div className="pt-1 space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-[9.5px] font-black uppercase text-orange-900/60 dark:text-orange-300 tracking-widest block leading-none">
                  {isBN ? 'বর্তমান ব্যালেন্স' : 'AVAILABLE BALANCE'}
                </span>
                
                {/* Premium Custom Currency Selector */}
                <div className="inline-flex items-center bg-white/80 dark:bg-stone-850 backdrop-blur-xs border border-orange-200/60 dark:border-stone-750 p-0.5 rounded-xl shadow-3xs">
                  <button
                    onClick={() => setCurrency('BDT')}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-black tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                      currency === 'BDT'
                        ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-xs'
                        : 'text-orange-900 dark:text-orange-200 hover:text-orange-700 dark:hover:text-orange-100 hover:bg-orange-50/50'
                    }`}
                  >
                    ৳ BDT
                  </button>
                  <button
                    onClick={() => setCurrency('USD')}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-black tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                      currency === 'USD'
                        ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-xs'
                        : 'text-orange-900 dark:text-orange-200 hover:text-orange-700 dark:hover:text-orange-100 hover:bg-orange-50/50'
                    }`}
                  >
                    $ USD
                  </button>
                </div>
              </div>
              
              <div className="flex items-baseline gap-2">
                {/* Premium chic tracking-tighter sans font */}
                <span className="text-3xl md:text-4xl font-black text-orange-950 dark:text-stone-100 tracking-tighter font-sans leading-none">
                  {currency === 'BDT' ? '৳' : '$'}{currency === 'BDT' 
                    ? profile.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
                    : (profile.balance / 124).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                  }
                </span>
              </div>
            </div>
          </div>
 
          {/* Right Block: Deposit Button & Recent 5 Transactions */}
          <div className="flex flex-col sm:items-end justify-between gap-4 shrink-0">
            <div className="flex flex-wrap gap-2.5">
              {/* Deposit Button */}
              <button
                id="top-card-deposit-btn"
                onClick={() => onOpenService('add_money')}
                className="bg-orange-950 dark:bg-orange-900 hover:bg-orange-900 dark:hover:bg-orange-850 text-white font-extrabold text-[11px] md:text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition duration-300 active:scale-95 shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
              >
                <PlusCircle size={14} />
                {isBN ? 'ডিপোজিট করুন' : 'Deposit Money'}
              </button>

              {/* Edit Profile Quick shortcut */}
              <button
                onClick={onOpenEditProfile}
                className="bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-750 border border-orange-200 dark:border-stone-700 text-orange-950 dark:text-stone-200 font-extrabold text-[11px] md:text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition duration-300 active:scale-95 shadow-2xs cursor-pointer hover:-translate-y-0.5"
              >
                <Pencil size={12} className="text-black" />
                {isBN ? 'প্রোফাইল' : 'Edit Profile'}
              </button>
            </div>

            {/* Recent 5 Transactions in place of the Quick Actions row */}
            <div className="w-full sm:w-[280px] bg-white/60 dark:bg-stone-900/60 backdrop-blur-md p-3 rounded-xl border border-orange-200/50 dark:border-stone-800 shadow-3xs space-y-1.5">
              <h4 className="text-[9px] font-black uppercase text-orange-950/70 dark:text-orange-200 tracking-widest flex items-center gap-1">
                <History size={10} className="text-black" />
                {isBN ? 'সাম্প্রতিক লেনদেন' : 'RECENT TRANSACTIONS'}
              </h4>
              <div className="divide-y divide-orange-950/5 dark:divide-stone-800 text-[10px] max-h-[110px] overflow-y-auto pr-1">
                {transactions.slice(0, 5).map((tx) => {
                  const isDebit = ['send_money', 'recharge', 'merchant_pay', 'cash_out'].includes(tx.type);
                  return (
                    <div 
                      key={tx.id} 
                      onClick={() => onOpenTransactionDetails(tx)} 
                      className="py-1 flex justify-between items-center cursor-pointer hover:bg-white/40 dark:hover:bg-stone-800/45 px-1 rounded transition"
                    >
                      <div className="truncate max-w-[140px]">
                        <span className="font-extrabold text-orange-950 dark:text-stone-100 block truncate">{tx.title}</span>
                        <span className="text-[8px] text-orange-900/60 dark:text-stone-400 block">{tx.date}</span>
                      </div>
                      <span className={`font-extrabold text-[10px] ${isDebit ? 'text-orange-800 dark:text-orange-400' : 'text-amber-700 dark:text-amber-400'}`}>
                        {isDebit ? '-' : '+'}৳{tx.amount.toLocaleString('en-US', { minimumFractionDigits: 1 })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* RENDER CATEGORIZED GHASH MODULES GRID */}

      {/* CATEGORY 1: Transfers */}
      <div className="bg-white dark:bg-black border border-stone-200/90 dark:border-stone-850 rounded-3xl p-5 shadow-xs transition duration-300">
        <h3 className="text-xs font-extrabold text-stone-500 dark:text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-2 pl-1">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          {labelDict.transfers}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {transfersList.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`ghash-transfer-${item.id}`}
                onClick={() => handleTileClick(item.id)}
                className="bg-[#fafafa] dark:bg-stone-850/60 hover:bg-white dark:hover:bg-stone-800 border border-stone-100 dark:border-stone-800 hover:border-orange-300/30 dark:hover:border-stone-700 rounded-2xl p-4 flex flex-col items-center justify-center text-center space-y-3 cursor-pointer group hover:shadow-md transition-all duration-300 active:scale-95"
              >
                <div className={`h-14 w-14 rounded-full ${item.bgCircle} dark:bg-stone-800/80 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={24} className="text-black" />
                </div>
                <span className="text-[11.5px] font-extrabold text-stone-800 dark:text-stone-200 tracking-tight group-hover:text-orange-650 dark:group-hover:text-orange-400 transition-colors line-clamp-1 block leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CATEGORY 2: Payments */}
      <div className="bg-white dark:bg-black border border-stone-200/90 dark:border-stone-850 rounded-3xl p-5 shadow-xs transition duration-300">
        <h3 className="text-xs font-extrabold text-stone-500 dark:text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-2 pl-1">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          {labelDict.payments}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {paymentsList.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`ghash-payment-${item.id}`}
                onClick={() => handleTileClick(item.id)}
                className="bg-[#fafafa] dark:bg-stone-850/60 hover:bg-white dark:hover:bg-stone-800 border border-stone-100 dark:border-stone-800 hover:border-orange-300/30 dark:hover:border-stone-700 rounded-2xl p-4 flex flex-col items-center justify-center text-center space-y-3 cursor-pointer group hover:shadow-md transition-all duration-300 active:scale-95"
              >
                <div className={`h-14 w-14 rounded-full ${item.bgCircle} dark:bg-stone-800/80 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={24} className="text-black" />
                </div>
                <span className="text-[11.5px] font-extrabold text-stone-800 dark:text-stone-200 tracking-tight group-hover:text-orange-650 dark:group-hover:text-orange-400 transition-colors line-clamp-1 block leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CATEGORY 3: Financial Services */}
      <div className="bg-white dark:bg-black border border-stone-200/90 dark:border-stone-850 rounded-3xl p-5 shadow-xs transition duration-300">
        <h3 className="text-xs font-extrabold text-stone-500 dark:text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-2 pl-1">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          {labelDict.financial}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {financialList.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`ghash-financial-${item.id}`}
                onClick={() => handleTileClick(item.id)}
                className="bg-[#fafafa] dark:bg-stone-850/60 hover:bg-white dark:hover:bg-stone-800 border border-stone-100 dark:border-stone-800 hover:border-amber-300/30 dark:hover:border-stone-700 rounded-2xl p-4 flex flex-col items-center justify-center text-center space-y-3 cursor-pointer group hover:shadow-md transition-all duration-300 active:scale-95"
              >
                <div className={`h-14 w-14 rounded-full ${item.bgCircle} dark:bg-stone-800/80 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={24} className="text-black" />
                </div>
                <span className="text-[11.5px] font-extrabold text-stone-800 dark:text-stone-200 tracking-tight group-hover:text-orange-650 dark:group-hover:text-amber-500 transition-colors line-clamp-1 block leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
