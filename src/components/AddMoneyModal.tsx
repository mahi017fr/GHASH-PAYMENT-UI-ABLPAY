/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  CreditCard,
  Lock,
  CheckCircle,
  TrendingDown,
  Info,
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { POPULAR_BANKS } from '../data/mockData';

interface AddMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (amount: number, bankOrMethodName: string) => void;
}

export default function AddMoneyModal({ isOpen, onClose, onSuccess }: AddMoneyModalProps) {
  if (!isOpen) return null;

  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<{ id: string; name: string; type: 'bank' | 'card'; logo: string } | null>(null);
  
  // Card Details state
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const [error, setError] = useState('');

  const PAYMENT_METHODS = [
    { id: 'visa', name: 'Visa Debit Card', type: 'card' as const, logo: '💳 Visa' },
    { id: 'mastercard', name: 'Mastercard Gold', type: 'card' as const, logo: '💳 MasterCard' },
    { id: 'dbbl', name: 'Dutch-Bangla Bank (DBBL)', type: 'bank' as const, logo: '🏦 DBBL' },
    { id: 'city', name: 'City Bank Internet Pay', type: 'bank' as const, logo: '🏦 City Bank' },
    { id: 'nagad', name: 'Nagad Wallet Link', type: 'bank' as const, logo: '🟠 Nagad load' },
  ];

  const handleNextStep1 = () => {
    setError('');
    const amtVal = parseFloat(amount);
    if (isNaN(amtVal) || amtVal <= 0) {
      setError('Please input a valid sum BDT to recharge');
      return;
    }
    if (!selectedMethod) {
      setError('Please choose a bank, card, or loader method');
      return;
    }
    setStep(2);
  };

  const handleAuthorize = () => {
    setError('');
    if (selectedMethod?.type === 'card') {
      if (!cardNumber || cardNumber.length < 12) {
        setError('Please input a valid debit credit card number string');
        return;
      }
      if (!cardHolder) {
        setError('Enter name of card holder');
        return;
      }
      if (!cvv || cvv.length < 3) {
        setError('Card validation CVV digits error');
        return;
      }
    }

    // Success action triggers balance addition
    onSuccess(parseFloat(amount), selectedMethod?.name || 'Bank Recharge');
    setStep(3);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        className="bg-stone-950 border border-orange-900/30 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="p-5 border-b border-orange-950 flex justify-between items-center bg-gradient-to-r from-orange-950/20 to-stone-950 text-stone-100">
          <h3 className="font-bold text-base flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
            Add Money Gateway
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-orange-900/25 text-stone-400 hover:text-orange-400 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-stone-200">
          
          {error && (
            <div className="p-3 bg-red-950/25 border border-red-500/20 rounded-xl flex items-center gap-2 text-xs text-red-400">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: Enter Sum and Choose Method */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs text-orange-400 font-bold block mb-1">Enter Reload Amount (৳)</label>
                <div className="relative">
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    required
                    value={amount}
                    onChange={(e) => { setAmount(e.target.value); setError(''); }}
                    className="w-full bg-stone-900 border border-orange-950 rounded-xl px-4 py-2.5 text-lg font-black text-center font-mono text-stone-100 focus:outline-none focus:border-orange-500"
                  />
                  <span className="absolute left-4 top-3 text-lg font-bold text-stone-500">৳</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-stone-400 font-bold block">Choose Loading Method</label>
                <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {PAYMENT_METHODS.map(method => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => { setSelectedMethod(method); setError(''); }}
                      className={`flex items-center justify-between p-3 rounded-xl border text-left text-xs font-semibold select-none transition ${selectedMethod?.id === method.id ? 'bg-orange-500/10 border-orange-500 text-orange-400' : 'bg-stone-900 border-orange-950/20 text-stone-400 hover:bg-stone-850'}`}
                    >
                      <span className="font-bold">{method.name}</span>
                      <span className="text-[10px] bg-stone-950 px-2 py-0.5 rounded border border-orange-950">{method.logo}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextStep1}
                className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-stone-950 rounded-xl font-bold text-xs uppercase tracking-wider transition"
              >
                Proceed to Checkout
              </button>
            </div>
          )}

          {/* STEP 2: Checkout / Input Card details */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="bg-stone-900 p-3 rounded-2xl border border-orange-950/20 flex justify-between items-center text-xs">
                <div>
                  <span className="text-stone-550 block uppercase text-[8px] font-bold">Transaction Sum</span>
                  <span className="font-black text-stone-200">৳{amount} BDT</span>
                </div>
                <div>
                  <span className="text-stone-550 block uppercase text-[8px] font-bold">Method Code</span>
                  <span className="font-mono text-orange-400">{selectedMethod?.name}</span>
                </div>
              </div>

              {selectedMethod?.type === 'card' ? (
                <div className="space-y-3">
                  {/* Interactive Card mock element */}
                  <div className="bg-gradient-to-br from-orange-800 via-amber-900 to-stone-950 p-4 rounded-xl text-xs flex flex-col justify-between h-36 border border-orange-500/30 shadow relative">
                    <div className="flex justify-between items-start">
                      <span className="font-black italic text-sm tracking-wider text-white">GHASH Secure Pay</span>
                      <CreditCard size={20} className="text-white/80 animate-pulse" />
                    </div>
                    <div className="font-mono text-center tracking-widest text-sm text-stone-100 font-extrabold pr-4 py-1">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </div>
                    <div className="flex justify-between font-mono text-[9px] text-stone-250">
                      <div>
                        <span>CARD HOLDER</span>
                        <div className="font-bold tracking-wide uppercase text-white truncate max-w-[120px]">{cardHolder || 'Your Name'}</div>
                      </div>
                      <div className="text-right">
                        <span>EXPIRES</span>
                        <div className="font-bold text-white">{expiry || 'MM/YY'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="Card Number (16 digits)"
                      maxLength={16}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-stone-900 border border-orange-950 rounded px-2.5 py-1 text-xs text-stone-200 focus:outline-none"
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                      <input
                        type="text"
                        placeholder="Holder Name"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="col-span-2 bg-stone-900 border border-orange-950 rounded px-2.5 py-1 text-xs text-stone-200 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="CVV"
                        maxLength={3}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        className="bg-stone-900 border border-orange-950 rounded px-2.5 py-1 text-xs text-stone-155 text-center focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center p-4 bg-stone-900/60 rounded-xl space-y-2 border border-orange-950/20 text-xs">
                  <span className="text-lg">🔐</span>
                  <p className="text-stone-300 font-bold">Secure Banking Portal Redirection</p>
                  <p className="text-stone-500 text-[10px]">By hitting Authorize, you trigger bank APIs and verify OTP code simulation tags on browser.</p>
                </div>
              )}

              <button
                type="button"
                onClick={handleAuthorize}
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-400 text-stone-950 font-extrabold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow"
              >
                <ShieldCheck size={14} />
                Authorize Transfer
              </button>
            </div>
          )}

          {/* STEP 3: Completed Checkout */}
          {step === 3 && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-4 text-center space-y-4"
            >
              <div className="h-10 w-10 bg-orange-500/10 border border-orange-500/30 text-orange-400 rounded-full flex items-center justify-center text-xl mx-auto shadow animate-bounce">
                ✓
              </div>
              <div>
                <h4 className="font-extrabold text-stone-100 text-base">Recharge Completed!</h4>
                <p className="text-xs text-stone-400 mt-1">৳{amount} loaded into wallet balance via {selectedMethod?.name}.</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 bg-orange-500 hover:bg-orange-400 text-stone-950 font-bold rounded-xl text-xs"
              >
                Return to Dashboard
              </button>
            </motion.div>
          )}

        </div>
      </motion.div>
    </div>
  );
}
