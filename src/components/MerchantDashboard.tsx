/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  Coins,
  QrCode,
  Link,
  Plus,
  Copy,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { UserProfile, Language, Transaction } from '../types';

interface MerchantDashboardProps {
  profile: UserProfile;
  lang: Language;
  transactions: Transaction[];
  onAddMerchantBalance: (amount: number, clientName: string) => void;
  onTransferMerchantToPersonal: (amount: number) => void;
  onOpenQR: () => void;
}

export default function MerchantDashboard({
  profile,
  lang,
  transactions,
  onAddMerchantBalance,
  onTransferMerchantToPersonal,
  onOpenQR
}: MerchantDashboardProps) {
  const [payLinkAmount, setPayLinkAmount] = useState('');
  const [payLinkRef, setPayLinkRef] = useState('');
  const [copylinkText, setCopylinkText] = useState('');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  // Filter payment receipts (merchant_pay received)
  const paymentsReceived = transactions.filter(t => t.type === 'merchant_pay');

  // Math summary for Merchant Store
  const totalReceived = paymentsReceived.reduce((acc, current) => acc + current.amount, 0);
  const todaysEarning = paymentsReceived.slice(0, 3).reduce((acc, current) => acc + current.amount, 0);

  const handleGenerateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payLinkAmount) return;
    const amountVal = parseFloat(payLinkAmount);
    if (isNaN(amountVal) || amountVal <= 0) return;

    const baseDevUrl = window.location.href.split('?')[0];
    const generatedUrl = `${baseDevUrl}?merchantPhone=${profile.phone}&amount=${amountVal}&ref=${encodeURIComponent(payLinkRef || 'Invoice')}`;
    setCopylinkText(generatedUrl);
    setIsCopied(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(copylinkText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSelfPayment = () => {
    const randomAmount = Math.floor(Math.random() * 2000) + 100;
    const dummyNames = ['Mahmudul Hasan', 'Zarin Tasnim', 'Nabila Islam', 'Tanvir Ahmed', 'Kamrul Hasan'];
    const selectedName = dummyNames[Math.floor(Math.random() * dummyNames.length)];
    onAddMerchantBalance(randomAmount, selectedName);
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(payoutAmount);
    if (isNaN(val) || val <= 0 || val > profile.merchantBalance) {
      alert('Invalid payout amount or insufficient funds.');
      return;
    }
    onTransferMerchantToPersonal(val);
    setPayoutAmount('');
    setShowPayoutModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. GIGANTIC MERCHANT CARD BANNER - Sobar upore and boro thakbe */}
      <div 
        className="p-6 md:p-8 bg-white dark:bg-black border border-stone-200 dark:border-stone-850 shadow-md rounded-3xl relative overflow-hidden select-none text-stone-900 dark:text-stone-100"
        id="prominent-merchant-banner"
      >
        <div className="absolute right-0 top-0 h-44 w-44 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pb-5 border-b border-stone-100 dark:border-stone-850">
          <div className="space-y-1.5 flex-1">
            <span className="text-[9px] bg-orange-500/10 dark:bg-stone-900 text-orange-700 dark:text-orange-400 border border-orange-100 dark:border-stone-800 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider font-display">
              Verified Merchant Ledger
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-stone-900 dark:text-stone-100 font-display mt-0.5">{profile.merchantName || 'GHASH Groceries Ltd'}</h2>
            <p className="text-xs text-stone-400 font-semibold">Category Tags: <span className="text-orange-600 dark:text-orange-400 font-bold">{profile.merchantCategory || 'Retails / General Goods'}</span></p>
          </div>
          
          <button
            type="button"
            onClick={onOpenQR}
            className="p-3 border border-stone-200 dark:border-stone-800 rounded-xl bg-stone-50 dark:bg-stone-950 text-orange-600 dark:text-orange-400 hover:bg-orange-500/10 dark:hover:bg-stone-900 hover:text-orange-700 transition duration-300 shadow-xs focus:outline-none cursor-pointer active:scale-95 shrink-0"
            title="Display Store QR code"
          >
            <QrCode size={18} />
          </button>
        </div>

        {/* Quick Balance Section inside prominent banner */}
        <div className="mt-5 flex flex-col sm:flex-row justify-between sm:items-center gap-5">
          <div>
            <span className="text-[10px] text-stone-400 dark:text-stone-500 uppercase font-bold tracking-widest block font-sans">Merchant Ledger Balance</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-3xl md:text-5xl font-black text-stone-900 dark:text-stone-100 font-display">
                ৳{profile.merchantBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xs text-stone-450 dark:text-stone-400 font-bold font-sans">BDT</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 sm:pt-0">
            <button
              type="button"
              onClick={() => setShowPayoutModal(true)}
              className="px-4.5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 font-sans"
            >
              <Coins size={14} className="text-white" />
              Payout to Personal Wallet
            </button>
            
            <button
              type="button"
              onClick={handleSelfPayment}
              className="px-4 py-2.5 bg-stone-50 dark:bg-stone-955 hover:bg-stone-100 dark:hover:bg-stone-900 border border-stone-200 dark:border-stone-850 text-orange-600 dark:text-orange-400 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer active:scale-95 font-sans"
            >
              <Plus size={14} />
              Simulate Customer Payout
            </button>
          </div>
        </div>
      </div>

      {/* 2. LOWER LAYOUT COLUMN SPLIT FOR PC */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        
        {/* Bill link deep generator (Takes 2 Columns) */}
        <div className="md:col-span-2 bg-white dark:bg-black border border-stone-200/95 dark:border-stone-850 p-5 space-y-4 rounded-3xl shadow-xs text-stone-900 dark:text-stone-100">
          <div>
            <h3 className="font-black text-stone-855 dark:text-stone-200 text-xs tracking-wider uppercase flex items-center gap-1.5 leading-none">
              <Link size={15} className="text-orange-600" />
              Invoice Link & QR Generator
            </h3>
            <p className="text-[10px] text-stone-400 mt-0.5 font-semibold">Generate sum embedded URLs and checkout panels. Simulates point-of-sale scanning.</p>
          </div>

          <form onSubmit={handleGenerateLink} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[9px] text-stone-500 dark:text-stone-400 uppercase font-black block mb-1 pl-0.5 tracking-wider">Bill Amount BDT (৳)</label>
              <input
                type="number"
                placeholder="e.g. 1500"
                required
                min="1"
                value={payLinkAmount}
                onChange={(e) => setPayLinkAmount(e.target.value)}
                className="bg-stone-50 dark:bg-stone-955 border border-stone-200/80 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-orange-600 w-full font-bold"
              />
            </div>
            <div>
              <label className="text-[9px] text-stone-500 dark:text-stone-400 uppercase font-black block mb-1 pl-0.5 tracking-wider">Reference Memo / Order ID</label>
              <input
                type="text"
                placeholder="e.g. Order #5910"
                value={payLinkRef}
                onChange={(e) => setPayLinkRef(e.target.value)}
                className="bg-stone-50 dark:bg-stone-955 border border-stone-200/80 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-orange-600 w-full font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                id="generate-invoice-btn"
                type="submit"
                className="w-full py-2.5 bg-orange-500/10 dark:bg-stone-955 text-orange-700 dark:text-orange-400 border border-orange-100 dark:border-stone-800 hover:bg-orange-100 dark:hover:bg-stone-900 transition rounded-xl text-xs font-black cursor-pointer uppercase tracking-wider"
              >
                Generate Bill deep-link & checkout QR
              </button>
            </div>
          </form>

          {copylinkText && (
            <div className="bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center text-[10px] text-stone-500 dark:text-stone-400 font-black tracking-wider">
                <span>SUBSCRIBER BILLING DEEP-LINK REGISTER</span>
                <span className="text-emerald-600 font-extrabold uppercase">READY Gate</span>
              </div>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={copylinkText}
                  className="bg-white dark:bg-black border border-stone-200 dark:border-stone-800 rounded-xl py-2 px-3 text-[11px] text-orange-700 dark:text-orange-400 font-mono flex-1 focus:outline-none font-bold"
                />
                <button
                  id="copy-invoice-link-btn"
                  onClick={copyToClipboard}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 font-bold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  {isCopied ? 'Copied' : 'Copy'}
                </button>
              </div>

              {/* QR representation for bill scanning */}
              <div className="pt-3 flex flex-col items-center justify-center p-3 bg-white dark:bg-black rounded-2xl border border-dashed border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="bg-white dark:bg-stone-950 p-3 rounded-2xl inline-block border border-stone-200 dark:border-stone-800 shadow-sm">
                  <div className="h-28 w-28 bg-stone-50 dark:bg-black flex flex-col items-center justify-center border border-stone-100 dark:border-stone-800 p-1 relative text-[7px] text-stone-800 dark:text-stone-300 font-mono font-bold leading-none select-all text-center">
                    <div className="grid grid-cols-4 gap-1 opacity-8 w-full h-full p-1">
                      {Array.from({ length: 16 }).map((_, i) => (
                        <div key={i} className={`rounded-xs ${i % 3 === 0 || i % 5 === 0 ? 'bg-stone-900' : 'bg-transparent'}`} />
                      ))}
                    </div>
                    <div className="absolute inset-0 bg-white/95 dark:bg-black/95 flex flex-col items-center justify-center p-2 text-center rounded">
                      <span className="block text-[8px] font-extrabold text-emerald-700 tracking-tighter mb-1 uppercase font-display">GHASH CHECKOUT</span>
                      <span className="text-base text-stone-900 dark:text-stone-100 font-black font-display font-sans">৳{payLinkAmount}</span>
                      <span className="text-[7.5px] text-stone-400 font-sans truncate w-full mt-1">Ref: {payLinkRef || 'Invoice'}</span>
                    </div>
                  </div>
                </div>
                <p className="text-[9px] text-stone-400 mt-2 text-center font-bold">Show this bill card or share the URL with clients</p>
              </div>
            </div>
          )}
        </div>

        {/* Stats Summary Panel (Takes 1 Column) */}
        <div className="md:col-span-1 space-y-6">
          
          <div className="grid grid-cols-1 gap-4">
            {/* Sales Volume */}
            <div className="bg-white dark:bg-black border border-stone-200/95 dark:border-stone-850 p-4 flex flex-col justify-between h-[100px] rounded-2xl shadow-xs text-stone-900 dark:text-stone-100">
              <div>
                <span className="text-stone-400 dark:text-stone-500 text-[10px] uppercase font-bold tracking-widest block">Total Sales volume</span>
                <h4 className="text-2xl font-black font-display text-stone-900 dark:text-stone-100 mt-0.5">৳{totalReceived.toLocaleString()}</h4>
              </div>
              <span className="text-[9px] text-orange-600 dark:text-orange-400 flex items-center gap-0.5 font-bold uppercase tracking-wider">
                <TrendingUp size={10} /> +12.4% weekly inflow
              </span>
            </div>

            {/* Commissions */}
            <div className="bg-white dark:bg-black border border-stone-200/95 dark:border-stone-850 p-4 flex flex-col justify-between h-[100px] rounded-2xl shadow-xs text-stone-900 dark:text-stone-100">
              <div>
                <span className="text-stone-400 dark:text-stone-500 text-[10px] uppercase font-bold tracking-widest block">GHASH Commission fee</span>
                <h4 className="text-2xl font-black font-display text-orange-600 dark:text-orange-400 mt-0.5">0.00%</h4>
              </div>
              <span className="text-[9px] text-orange-750 dark:text-orange-500 font-bold uppercase block tracking-wider">COMMUNITY EMPOWERED PLATFORM</span>
            </div>
          </div>

          {/* Customer received inflow payment logs */}
          <div className="bg-white dark:bg-black border border-stone-200/95 dark:border-stone-850 p-4 space-y-3 rounded-2xl shadow-xs text-stone-900 dark:text-stone-100">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-stone-855 dark:text-stone-200 flex items-center gap-1.5 border-b border-stone-105 dark:border-stone-850 pb-2">
              <Coins size={12} className="text-orange-600" />
              Live Received Payments
            </h4>

            <div className="divide-y divide-stone-100 dark:divide-stone-850 max-h-[190px] overflow-y-auto pr-1">
              {paymentsReceived.length === 0 ? (
                <div className="py-6 text-center text-[10px] text-stone-400 leading-normal font-bold">
                  No sales received yet.<br/>Tap 'Simulate Customer Payout' above.
                </div>
              ) : (
                paymentsReceived.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="py-2.5 flex justify-between items-center px-0.5 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-900/50 transition duration-150">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-orange-500/10 dark:bg-stone-950 text-orange-600 dark:text-orange-400 flex items-center justify-center font-black text-xs border border-orange-100 dark:border-stone-850 font-mono">
                        +
                      </div>
                      <div>
                        <span className="block text-[11px] font-black text-stone-800 dark:text-stone-200 font-display">{tx.senderOrReceiver}</span>
                        <span className="text-[8.5px] text-stone-400 block font-semibold">Ref: {tx.reference || 'None'}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-orange-600 dark:text-orange-400 block font-display">+৳{tx.amount}</span>
                      <span className="text-[8px] text-stone-400 block font-mono">{tx.transactionId}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Payout to Personal Wallet Modal overlay (Preserved & Styled) */}
      <AnimatePresence>
        {showPayoutModal && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-black border border-stone-200 dark:border-stone-850 p-6 rounded-3xl w-full max-w-sm space-y-4 shadow-2xl relative text-stone-900 dark:text-stone-100"
            >
              <div>
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-lg font-display">Merchant Payout</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">Move cash immediately into your Personal account. Secure & instant.</p>
              </div>

              <form onSubmit={handleTransferSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] text-stone-500 dark:text-stone-400 font-bold block mb-1">Available sum: ৳{profile.merchantBalance.toLocaleString()}</label>
                  <input
                    type="number"
                    placeholder="Payout sum BDT"
                    required
                    min="1"
                    max={profile.merchantBalance}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    className="bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl px-3 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-orange-600 w-full font-bold"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-black shadow-sm transition cursor-pointer"
                  >
                    Confirm Payout
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPayoutModal(false)}
                    className="flex-1 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-250 dark:border-stone-800 text-stone-600 dark:text-stone-300 rounded-xl text-xs font-semibold cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-900"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
