/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Wallet,
  Receipt,
  CheckCircle,
  Clock,
  AlertCircle,
  Gift,
  Bell,
  Megaphone,
  Sparkles,
  ChevronRight,
  Copy,
  Check
} from 'lucide-react';
import { UserProfile, Language, Transaction } from '../types';

interface RightSidebarProps {
  profile: UserProfile;
  lang: Language;
  transactions: Transaction[];
  onOpenService: (service: string) => void;
  onOpenNotifications: () => void;
}

export default function RightSidebar({
  profile,
  lang,
  transactions,
  onOpenService,
  onOpenNotifications
}: RightSidebarProps) {
  const isBN = lang === 'BN';
  const [copiedReferral, setCopiedReferral] = useState(false);

  // Dynamic values based on transaction history
  const totalTxCount = 128 + transactions.length;
  const successfulTxCount = 120 + transactions.filter(t => t.status === 'Completed' || !t.status).length;
  const pendingTxCount = 8;
  const failedTxCount = 0;

  const handleReferNow = () => {
    navigator.clipboard.writeText(`https://ghash.com/refer/${profile.phone}`);
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2500);
    alert(isBN ? 'রেফারেল লিংক কপি করা হয়েছে!' : 'Referral Link copied to clipboard!');
  };

  return (
    <div className="space-y-6 w-full">
      
      {/* 1. QUICK SUMMARY */}
      <div className="bg-white dark:bg-black border border-stone-200/80 dark:border-stone-850 rounded-3xl p-5 shadow-2xs space-y-4">
        <h3 className="text-stone-400 dark:text-stone-500 font-black text-[10.5px] uppercase tracking-wider font-sans">
          {isBN ? 'সংক্ষিপ্ত সারসংক্ষেপ' : 'QUICK SUMMARY'}
        </h3>
        
        <div className="space-y-3.5">
          {/* Total Balance */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-orange-100/70 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shadow-3xs">
                <Wallet size={16} className="stroke-[2.5px] text-black" />
              </div>
              <span className="text-stone-600 dark:text-stone-300 font-extrabold text-xs">
                {isBN ? 'মোট ব্যালেন্স' : 'Total Balance'}
              </span>
            </div>
            <span className="text-stone-900 dark:text-stone-100 font-black text-xs font-sans">
              ৳{profile.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>

          {/* Total Transactions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-amber-100/70 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-3xs">
                <Receipt size={16} className="stroke-[2.5px] text-black" />
              </div>
              <span className="text-stone-600 dark:text-stone-300 font-extrabold text-xs">
                {isBN ? 'মোট লেনদেন' : 'Total Transactions'}
              </span>
            </div>
            <span className="text-stone-900 dark:text-stone-100 font-black text-xs font-sans">
              {totalTxCount}
            </span>
          </div>

          {/* Successful */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-orange-100/70 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shadow-3xs">
                <CheckCircle size={16} className="stroke-[2.5px] text-black" />
              </div>
              <span className="text-stone-600 dark:text-stone-300 font-extrabold text-xs">
                {isBN ? 'সফল লেনদেন' : 'Successful'}
              </span>
            </div>
            <span className="text-orange-600 dark:text-orange-400 font-black text-xs font-sans">
              {successfulTxCount}
            </span>
          </div>

          {/* Pending */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-amber-100/70 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-3xs">
                <Clock size={16} className="stroke-[2.5px] text-black" />
              </div>
              <span className="text-stone-600 dark:text-stone-300 font-extrabold text-xs">
                {isBN ? 'প্রক্রিয়াধীন' : 'Pending'}
              </span>
            </div>
            <span className="text-amber-600 dark:text-amber-400 font-black text-xs font-sans">
              {pendingTxCount}
            </span>
          </div>

          {/* Failed */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-rose-100/70 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-3xs">
                <AlertCircle size={16} className="stroke-[2.5px] text-black" />
              </div>
              <span className="text-stone-600 dark:text-stone-300 font-extrabold text-xs">
                {isBN ? 'ব্যর্থ লেনদেন' : 'Failed'}
              </span>
            </div>
            <span className="text-rose-600 dark:text-rose-400 font-black text-xs font-sans">
              {failedTxCount}
            </span>
          </div>
        </div>
      </div>

      {/* 2. REFER & EARN */}
      <div className="bg-gradient-to-br from-[#fff6ed] to-[#ffedd5] dark:from-black dark:to-black border border-orange-200/50 dark:border-orange-900/40 rounded-3xl p-5 relative overflow-hidden flex items-center justify-between shadow-2xs group">
        <div className="absolute top-0 right-0 p-1 bg-orange-500/10 rounded-bl-2xl">
          <Sparkles size={11} className="text-black animate-pulse" />
        </div>
        
        <div className="space-y-1.5 max-w-[160px] z-10">
          <h3 className="text-stone-900 dark:text-stone-100 font-black text-base font-display tracking-tight leading-tight">
            {isBN ? 'রেফার করুন ও আয় করুন' : 'Refer & Earn'}
          </h3>
          <p className="text-stone-500 dark:text-stone-400 font-bold text-[10.5px] leading-snug">
            {isBN 
              ? 'আপনার বন্ধুদের আমন্ত্রণ জানান এবং পান ৳৫০ বোনাস!' 
              : 'Invite your friends and earn ৳50 Bonus!'}
          </p>
          <button
            onClick={handleReferNow}
            className="bg-[#ea580c] dark:bg-[#9a3412] hover:bg-[#c2410c] dark:hover:bg-[#ea580c] active:scale-95 text-white font-extrabold text-[11px] px-4 py-2 rounded-xl transition duration-300 shadow-sm mt-2 flex items-center gap-1 cursor-pointer"
          >
            {copiedReferral ? <Check size={11} /> : <Gift size={11} />}
            <span>{copiedReferral ? (isBN ? 'কপি হয়েছে' : 'Copied') : (isBN ? 'রেফার করুন' : 'Refer Now')}</span>
          </button>
        </div>

        {/* Beautiful CSS Gift Box with confetti */}
        <div className="relative w-24 h-24 flex items-center justify-center shrink-0 z-0">
          {/* Confetti particles */}
          <div className="absolute top-2 left-4 w-1.5 h-1.5 bg-yellow-400 rounded-full animate-ping" style={{ animationDuration: '3s' }} />
          <div className="absolute top-4 right-6 w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDuration: '4s' }} />
          <div className="absolute bottom-4 left-3 w-1.5 h-1.5 bg-rose-400 rounded-full animate-pulse" />
          <div className="absolute bottom-2 right-4 w-1 h-1 bg-orange-400 rounded-full" />
          
          {/* Green gift box representation matching the 2nd picture */}
          <div className="w-14 h-14 bg-[#ea580c] rounded-lg relative shadow-md group-hover:scale-105 transition-transform duration-300 flex items-center justify-center">
            {/* Horizontal ribbon */}
            <div className="absolute top-1/2 left-0 right-0 h-2.5 bg-[#fcc419] -translate-y-1/2 rounded-xs" />
            {/* Vertical ribbon */}
            <div className="absolute left-1/2 top-0 bottom-0 w-2.5 bg-[#fcc419] -translate-x-1/2 rounded-xs" />
            {/* Lid */}
            <div className="absolute -top-0.5 left-0 right-0 h-3 bg-[#f97316] rounded-t-lg shadow-sm border-b border-[#ea580c]/40" />
            {/* Bow top loops */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex gap-0.5">
              <div className="w-4 h-4 rounded-full border-[2.5px] border-[#fcc419] rotate-45 transform origin-bottom-right" />
              <div className="w-4 h-4 rounded-full border-[2.5px] border-[#fcc419] -rotate-45 transform origin-bottom-left" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. NOTIFICATIONS */}
      <div className="bg-white dark:bg-black border border-stone-200/80 dark:border-stone-850 rounded-3xl p-5 shadow-2xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-stone-400 dark:text-stone-500 font-black text-[10.5px] uppercase tracking-wider font-sans">
            {isBN ? 'বিজ্ঞপ্তি' : 'NOTIFICATIONS'}
          </h3>
          <button
            onClick={onOpenNotifications}
            className="text-orange-500 hover:text-orange-600 font-extrabold text-[10.5px] transition cursor-pointer"
          >
            {isBN ? 'সব দেখুন' : 'View All'}
          </button>
        </div>

        <div className="space-y-3.5">
          {/* Cashback Received */}
          <div className="flex items-start gap-3 group">
            <div className="h-9 w-9 rounded-2xl bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 shadow-3xs">
              <Gift size={16} className="stroke-[2.5px] text-black" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-stone-850 dark:text-stone-200 font-black text-xs group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                {isBN ? 'ক্যাশব্যাক পেয়েছেন' : 'Cashback Received'}
              </h4>
              <p className="text-stone-500 dark:text-stone-400 font-semibold text-[10px] mt-0.5 leading-snug">
                {isBN ? 'আপনি ৳৫০ ক্যাশব্যাক পেয়েছেন' : 'You received ৳50 cashback'}
              </p>
            </div>
            <span className="text-stone-400 dark:text-stone-500 font-bold text-[8.5px] shrink-0 pt-0.5">
              2m ago
            </span>
          </div>

          {/* Bill Payment Successful */}
          <div className="flex items-start gap-3 group">
            <div className="h-9 w-9 rounded-2xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-3xs">
              <Receipt size={16} className="stroke-[2.5px] text-black" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-stone-850 dark:text-stone-200 font-black text-xs group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                {isBN ? 'বিল পেমেন্ট সফল হয়েছে' : 'Bill Payment Successful'}
              </h4>
              <p className="text-stone-500 dark:text-stone-400 font-semibold text-[10px] mt-0.5 leading-snug">
                {isBN ? 'আপনার বিদ্যুৎ বিল পরিশোধিত হয়েছে' : 'Your electricity bill paid'}
              </p>
            </div>
            <span className="text-stone-400 dark:text-stone-500 font-bold text-[8.5px] shrink-0 pt-0.5">
              1h ago
            </span>
          </div>

          {/* Offer Unlocked! */}
          <div className="flex items-start gap-3 group">
            <div className="h-9 w-9 rounded-2xl bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 shadow-3xs">
              <Sparkles size={16} className="stroke-[2.5px] text-black" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-stone-850 dark:text-stone-200 font-black text-xs group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                {isBN ? 'নতুন অফার আনলক হয়েছে!' : 'Offer Unlocked!'}
              </h4>
              <p className="text-stone-500 dark:text-stone-400 font-semibold text-[10px] mt-0.5 leading-snug">
                {isBN ? 'শুধুমাত্র আপনার জন্য বিশেষ অফার' : 'Special offer just for you'}
              </p>
            </div>
            <span className="text-stone-400 dark:text-stone-500 font-bold text-[8.5px] shrink-0 pt-0.5">
              3h ago
            </span>
          </div>
        </div>
      </div>

      {/* 4. LATEST NEWS */}
      <div className="bg-white dark:bg-black border border-stone-200/80 dark:border-stone-850 rounded-3xl p-5 shadow-2xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-stone-400 dark:text-stone-500 font-black text-[10.5px] uppercase tracking-wider font-sans">
            {isBN ? 'সর্বশেষ সংবাদ' : 'LATEST NEWS'}
          </h3>
          <button
            onClick={() => alert(isBN ? 'কোন নতুন সংবাদ এই মুহূর্তে নেই।' : 'No other news updates at this moment.')}
            className="text-orange-500 hover:text-orange-600 font-extrabold text-[10.5px] transition cursor-pointer"
          >
            {isBN ? 'সব দেখুন' : 'View All'}
          </button>
        </div>

        <div className="flex items-start gap-3 group">
          <div className="h-9 w-9 rounded-2xl bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 shadow-3xs">
            <Megaphone size={16} className="stroke-[2.5px] text-black" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-stone-850 dark:text-stone-200 font-black text-xs group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
              {isBN ? 'নতুন ফিচার চালু হয়েছে!' : 'New Feature Launched!'}
            </h4>
            <p className="text-stone-500 dark:text-stone-400 font-semibold text-[10px] mt-0.5 leading-snug">
              {isBN ? 'আমাদের নতুন উন্নত ড্যাশবোর্ড দেখুন' : 'Check out our new dashboard'}
            </p>
          </div>
          <span className="text-stone-400 dark:text-stone-500 font-bold text-[8.5px] shrink-0 pt-0.5">
            2d ago
          </span>
        </div>
      </div>

    </div>
  );
}
