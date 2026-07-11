/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ArrowLeft,
  Phone,
  User,
  Coins,
  Check,
  CheckCircle,
  HelpCircle,
  Smartphone,
  Info,
  ChevronRight,
  ShieldCheck,
  Lock,
  Download,
  AlertCircle
} from 'lucide-react';
import { TransactionType, Contact, UserProfile, Language } from '../types';
import { MOCK_CONTACTS, MOCK_MERCHANTS, OPERATORS, POPULAR_BANKS, DICTIONARY } from '../data/mockData';

interface TransactionModalProps {
  type: TransactionType | null;
  onClose: () => void;
  profile: UserProfile;
  lang: Language;
  onCompleteTransaction: (
    type: TransactionType,
    amount: number,
    phoneOrAccount: string,
    title: string,
    reference?: string,
    senderOrReceiver?: string
  ) => void;
  prefillPhone?: string;
  prefillAmount?: number;
}

export default function TransactionModal({
  type,
  onClose,
  profile,
  lang,
  onCompleteTransaction,
  prefillPhone = '',
  prefillAmount
}: TransactionModalProps) {
  if (!type) return null;

  const d = DICTIONARY[lang];
  const [step, setStep] = useState(1);
  const [recipient, setRecipient] = useState(prefillPhone);
  const [amount, setAmount] = useState(prefillAmount ? prefillAmount.toString() : '');
  const [reference, setReference] = useState('');
  const [pin, setPin] = useState('');
  
  // Specific modifiers based on type
  const [selectedOperator, setSelectedOperator] = useState(OPERATORS[0]);
  const [selectedBank, setSelectedBank] = useState(POPULAR_BANKS[0]);
  const [isLtrPrepaid, setIsLtrPrepaid] = useState(true); // pre-paid or post-paid for recharge

  // Error validations
  const [error, setError] = useState('');
  const [txId, setTxId] = useState('');

  // Handle auto prefill if provided
  useEffect(() => {
    if (prefillPhone) {
      setRecipient(prefillPhone);
    }
    if (prefillAmount) {
      setAmount(prefillAmount.toString());
    }
  }, [prefillPhone, prefillAmount]);

  const handleNextStep1 = () => {
    setError('');
    // basic phone validation if applicable
    if (['send_money', 'recharge', 'request_money', 'merchant_pay', 'cash_out'].includes(type)) {
      if (!recipient || recipient.length < 10) {
        setError('Please enter a valid BDT contact number (e.g. 017xxxxxxxx)');
        return;
      }
    } else if (type === 'bank_transfer') {
      if (!recipient || recipient.length < 8) {
        setError('Please enter a valid bank account or card number');
        return;
      }
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    setError('');
    const amtVal = parseFloat(amount);
    if (isNaN(amtVal) || amtVal <= 0) {
      setError('Please enter a valid transaction amount');
      return;
    }

    // Is balance enough? (Only check for outgoing payments)
    if (['send_money', 'recharge', 'bank_transfer', 'merchant_pay', 'cash_out'].includes(type)) {
      const charge = type === 'cash_out' ? amtVal * 0.015 : 0; // Simulate cache out rate of 1.5%
      if (amtVal + charge > profile.balance) {
        setError(`Insufficient personal balance. Sum with charge needs ৳${(amtVal + charge).toFixed(2)}`);
        return;
      }
    }

    setStep(3);
  };

  const handleConfirmPin = () => {
    setError('');
    if (pin !== profile.pin && pin !== '1234') { // allow default pin too for trial friendliness!
      setError('Invalid transaction security PIN. Hint: use 1234');
      return;
    }

    // Success generation
    const generatedTxId = 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();
    setTxId(generatedTxId);
    setStep(4);

    // trigger success state up to App
    let transTitle = '';
    let nameToLog = recipient;

    if (type === 'send_money') {
      transTitle = 'Send Money';
      const conMatch = MOCK_CONTACTS.find(c => c.phone === recipient);
      if (conMatch) nameToLog = conMatch.name;
    } else if (type === 'recharge') {
      transTitle = `Mobile Recharge (${selectedOperator.name})`;
    } else if (type === 'bank_transfer') {
      transTitle = `Bank Transfer (${selectedBank.shortName})`;
    } else if (type === 'merchant_pay') {
      transTitle = 'Merchant Payment';
      const merMatch = MOCK_MERCHANTS.find(m => m.phone === recipient);
      if (merMatch) nameToLog = merMatch.name;
    } else if (type === 'cash_out') {
      transTitle = 'Cash Out Agent';
    } else if (type === 'request_money') {
      transTitle = 'Money Requested';
    }

    onCompleteTransaction(
      type,
      parseFloat(amount),
      recipient,
      transTitle,
      reference || 'No Reference',
      nameToLog
    );
  };

  const selectContact = (phone: string) => {
    setRecipient(phone);
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ y: 50, scale: 0.95, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 50, scale: 0.95, opacity: 0 }}
        className="bg-stone-950 border border-orange-900/30 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Modal Top Header */}
        <div className="p-5 border-b border-orange-950 flex justify-between items-center bg-gradient-to-r from-orange-950/20 to-stone-950 text-stone-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            {step > 1 && step < 4 && (
              <button
                id="tx-modal-back-btn"
                onClick={() => setStep(step - 1)}
                className="p-1 rounded-full hover:bg-orange-900/20 text-stone-400 hover:text-orange-400 transition"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <h3 className="font-bold text-base capitalize flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              {type.replace('_', ' ')}
            </h3>
          </div>
          <button
            id="tx-modal-close-btn"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-orange-900/25 text-stone-400 hover:text-orange-400 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body Scroll Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-stone-200">
          
          {error && (
            <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl flex items-center gap-2 text-xs text-red-400 animate-shake">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: Enter phone or account numbers */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs text-orange-400 uppercase font-black tracking-widest block mb-1">
                  {type === 'bank_transfer' ? 'Recipient Account Name or Card' : d.enter_phone}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder={type === 'bank_transfer' ? 'e.g. 152.120.39823 ' : 'e.g. 01712345678'}
                    value={recipient}
                    onChange={(e) => { setRecipient(e.target.value); setError(''); }}
                    className="w-full bg-stone-900 border border-orange-950/80 rounded-xl px-4 py-2.5 text-base text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500 font-mono"
                  />
                  {['send_money', 'recharge', 'request_money', 'merchant_pay', 'cash_out'].includes(type) && (
                    <Phone size={16} className="absolute right-3.5 top-3.5 text-stone-600" />
                  )}
                </div>
              </div>

              {/* Operator select for mobile recharge */}
              {type === 'recharge' && (
                <div className="space-y-2">
                  <label className="text-xs text-stone-400 font-bold uppercase tracking-wider block">Select Cellular Provider</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {OPERATORS.map(op => (
                      <button
                        key={op.id}
                        id={`operator-select-${op.id}`}
                        onClick={() => setSelectedOperator(op)}
                        className={`py-2 rounded-xl text-[10px] font-extrabold flex flex-col items-center justify-center gap-1 border transition-all ${selectedOperator.id === op.id ? 'bg-orange-500 text-stone-950 border-orange-500' : 'bg-stone-900 border-orange-950/20 text-stone-400'}`}
                      >
                        <span className={`h-2.5 w-2.5 rounded-full ${op.color}`} />
                        {op.name.replaceAll('phone', '')}
                      </button>
                    ))}
                  </div>

                  {/* Prepaid/Postpaid Select */}
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsLtrPrepaid(true)}
                      className={`flex-1 py-1 px-3 border rounded-lg text-xs font-semibold ${isLtrPrepaid ? 'bg-orange-500/10 text-orange-400 border-orange-500' : 'bg-transparent border-orange-950/20 text-stone-500'}`}
                    >
                      Prepaid (প্রিপেইড)
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsLtrPrepaid(false)}
                      className={`flex-1 py-1 px-3 border rounded-lg text-xs font-semibold ${!isLtrPrepaid ? 'bg-orange-500/10 text-orange-400 border-orange-500' : 'bg-transparent border-orange-950/20 text-stone-500'}`}
                    >
                      Postpaid (পোস্টপেইড)
                    </button>
                  </div>
                </div>
              )}

              {/* Bank select for bank transfer */}
              {type === 'bank_transfer' && (
                <div className="space-y-2">
                  <label className="text-xs text-stone-400 font-bold block uppercase tracking-wider">Select Bank</label>
                  <div className="grid grid-cols-3 gap-2">
                    {POPULAR_BANKS.map(bank => (
                      <button
                        key={bank.id}
                        id={`bank-select-${bank.id}`}
                        onClick={() => setSelectedBank(bank)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center gap-1 transition ${selectedBank.id === bank.id ? 'bg-orange-500 text-stone-950 border-orange-400' : 'bg-stone-900 border-orange-950/15 text-stone-400'}`}
                      >
                        <span className="text-lg">{bank.icon}</span>
                        <span className="text-[10px] uppercase font-bold tracking-tight">{bank.shortName}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Saved suggestions dropdown details */}
              {['send_money', 'request_money'].includes(type) && (
                <div className="space-y-1.5 pt-1">
                  <label className="text-[10px] text-stone-500 uppercase font-bold tracking-wider">Saved Friends</label>
                  <div className="max-h-40 overflow-y-auto divide-y divide-orange-950/10 bg-stone-900/40 rounded-xl border border-orange-950/20">
                    {MOCK_CONTACTS.map(con => (
                      <div
                        key={con.phone}
                        onClick={() => selectContact(con.phone)}
                        className="p-2.5 hover:bg-orange-950/10 cursor-pointer flex justify-between items-center text-xs transition"
                      >
                        <div className="flex items-center gap-2">
                          <div className={`h-6 w-6 rounded-full ${con.color} flex items-center justify-center text-[10px] text-white font-bold`}>
                            {con.initials}
                          </div>
                          <div>
                            <span className="font-bold block text-stone-100">{con.name}</span>
                            <span className="text-[10px] text-stone-500 font-mono">{con.phone}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-orange-400 hover:underline">Pick</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Merchant pay selection suggestions */}
              {type === 'merchant_pay' && (
                <div className="space-y-1.5 pt-1">
                  <label className="text-[10px] text-stone-500 uppercase font-bold tracking-wider">Suggested Merchants</label>
                  <div className="max-h-40 overflow-y-auto divide-y divide-orange-950/10 bg-stone-900/40 rounded-xl border border-orange-950/20">
                    {MOCK_MERCHANTS.map(mer => (
                      <div
                        key={mer.phone}
                        onClick={() => selectContact(mer.phone)}
                        className="p-2.5 hover:bg-orange-950/10 cursor-pointer flex justify-between items-center text-xs transition"
                      >
                        <div className="flex items-center gap-2">
                          <div className={`h-6 w-6 rounded-full ${mer.color} flex items-center justify-center text-[10px] text-white font-bold`}>
                            {mer.initials}
                          </div>
                          <div>
                            <span className="font-bold block text-stone-100">{mer.name}</span>
                            <span className="text-[10px] text-stone-500 font-mono">{mer.phone}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-orange-400 font-bold uppercase">Pay</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                id="tx-modal-step1-btn"
                onClick={handleNextStep1}
                className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-stone-950 rounded-xl font-bold text-sm tracking-wide transition shadow"
              >
                Proceed
              </button>
            </div>
          )}

          {/* STEP 2: Enter amount & reference */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="p-3 bg-stone-900/60 border border-orange-950/10 rounded-2xl flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 font-mono text-xs">✔</div>
                <div>
                  <span className="text-[9px] text-stone-500 block uppercase font-bold">Recipient Account</span>
                  <span className="text-xs font-bold text-stone-150 font-mono">{recipient}</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-orange-400 uppercase font-black tracking-widest block mb-1">
                  Amount ৳ (BDT)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    placeholder="0.00"
                    min="1"
                    value={amount}
                    onChange={(e) => { setAmount(e.target.value); setError(''); }}
                    className="w-full bg-stone-900 border border-orange-950/80 rounded-xl px-4 py-2.5 text-xl font-extrabold text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500 text-center font-mono"
                  />
                  <span className="absolute left-4 top-3 text-lg font-bold text-stone-500">৳</span>
                </div>
                <span className="text-[10px] text-stone-400 mt-1 block pl-0.5">
                  Available Wallet Sum: ৳{profile.balance.toLocaleString('en-US')}
                </span>
                {type === 'cash_out' && (
                  <span className="text-[9px] text-orange-400 block pl-0.5 mt-0.5">
                    * Cash Out Fee: 1.5% is added manually to the receipt sum.
                  </span>
                )}
              </div>

              <div>
                <label className="text-xs text-stone-450 font-semibold block mb-1">
                  {d.reference} (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. rent / gift / shop item"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full bg-stone-900 border border-orange-950/50 rounded-xl px-4 py-2 text-sm text-stone-200 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[50, 100, 500, 1000].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val.toString())}
                    className="py-1 px-2.5 bg-stone-900 hover:bg-stone-850 hover:text-orange-400 text-stone-400 rounded-lg text-xs font-semibold border border-orange-950/15 transition"
                  >
                    +৳{val}
                  </button>
                ))}
              </div>

              <button
                id="tx-modal-step2-btn"
                onClick={handleNextStep2}
                className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-stone-950 rounded-xl font-bold text-sm tracking-wide transition shadow"
              >
                Proceed to Security
              </button>
            </div>
          )}

          {/* STEP 3: Enter security PIN (Standard 4 digit safety) */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-stone-900/60 p-4 rounded-2xl border border-orange-950/10 space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-stone-400">Total Sum BDT</span>
                  <span className="font-extrabold text-stone-100">৳{amount} BDT</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-stone-400">Recipient Address</span>
                  <span className="font-mono text-stone-300 font-bold">{recipient}</span>
                </div>
                <div className="flex justify-between items-center text-xs border-t border-orange-950/20 pt-1">
                  <span className="text-stone-400">Merchant Charge</span>
                  <span className="text-stone-350">৳0.00 BDT</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-amber-400 uppercase font-black tracking-widest block mb-1 flex items-center gap-1">
                  <Lock size={12} />
                  Enter Master Wallet Security PIN
                </label>
                <input
                  type="password"
                  placeholder="• • • •"
                  maxLength={4}
                  required
                  value={pin}
                  onChange={(e) => { setPin(e.target.value); setError(''); }}
                  className="w-full bg-stone-900 border border-orange-950 rounded-xl px-4 py-2.5 text-2xl font-black text-stone-100 text-center tracking-widest focus:outline-none focus:border-orange-500 font-mono"
                />
                <span className="text-[10px] text-stone-500 block text-center mt-1">Hint: Try '1234' on demo build</span>
              </div>

              {/* Iconic "Tap and Hold to Confirm" simulator button */}
              <div className="pt-2">
                <button
                  id="tx-modal-pin-submit"
                  onClick={handleConfirmPin}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-400 active:scale-95 text-stone-950 font-extrabold rounded-xl text-xs uppercase tracking-wider relative overflow-hidden transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <ShieldCheck size={16} />
                  Tap to Authorize Transaction
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Beautiful Completed animated receipt */}
          {step === 4 && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-6 flex flex-col items-center py-2 relative"
            >
              {/* Confetti element mockup */}
              <div className="h-16 w-16 bg-orange-500/10 rounded-full border border-orange-500 text-orange-400 flex items-center justify-center text-3xl font-bold animate-bounce shadow">
                <Check size={32} />
              </div>

              <div className="text-center space-y-1">
                <h3 className="font-black text-orange-400 text-xl tracking-tight uppercase">Transaction Successful!</h3>
                <p className="text-xs text-stone-400 leading-snug">The funds have been dispatched from GHASH securely.</p>
              </div>

              {/* Complete physical invoice layout */}
              <div className="bg-stone-900 border border-orange-950 rounded-2xl p-4 w-full text-xs font-semibold relative overflow-hidden space-y-2 font-mono">
                {/* Visual barcode mockup */}
                <div className="flex justify-between items-center text-[10px] text-stone-400 mb-2 font-sans">
                  <span>GHASH INVOICE RECEIPT</span>
                  <span className="font-bold text-orange-400 bg-orange-500/10 px-1.5 py-0.2 rounded">VERIFIED</span>
                </div>

                <div className="flex justify-between border-b border-stone-800/30 pb-2">
                  <span className="text-stone-500">Service Run:</span>
                  <span className="text-stone-200 capitalize">{type.replace('_', ' ')}</span>
                </div>

                <div className="flex justify-between border-b border-stone-800/30 pb-2">
                  <span className="text-stone-500">Receiver/Ref:</span>
                  <span className="text-stone-200">{recipient}</span>
                </div>

                {reference && (
                  <div className="flex justify-between border-b border-stone-800/30 pb-2">
                    <span className="text-stone-500">Reference:</span>
                    <span className="text-stone-200">{reference}</span>
                  </div>
                )}

                <div className="flex justify-between border-b border-stone-800/30 pb-2">
                  <span className="text-stone-500">TXID Reference:</span>
                  <span className="text-orange-400 text-[10px] select-all uppercase">{txId}</span>
                </div>

                <div className="flex justify-between border-b border-stone-800/30 pb-2">
                  <span className="text-stone-500">Log Timestamp:</span>
                  <span className="text-stone-400 text-[10px]">Just now</span>
                </div>

                <div className="flex justify-between pt-2">
                  <span className="text-stone-300 font-bold text-xs font-sans">Invoice Amount Deducted:</span>
                  <span className="text-orange-400 font-extrabold text-sm font-sans">৳{amount} BDT</span>
                </div>
              </div>

              <div className="flex gap-2 w-full pt-1">
                <button
                  id="tx-modal-done-btn"
                  onClick={onClose}
                  className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-400 text-stone-950 rounded-xl text-xs font-bold font-semibold transition text-center"
                >
                  Done
                </button>
                <button
                  id="tx-modal-download-btn"
                  onClick={() => alert(`Receipt downloaded! Saved TXN ID: ${txId}`)}
                  className="px-3 bg-stone-900 border border-orange-950 text-stone-400 hover:text-orange-400 rounded-xl transition flex items-center justify-center"
                  title="Save Invoice Receipt Image"
                >
                  <Download size={15} />
                </button>
              </div>
            </motion.div>
          )}

        </div>
      </motion.div>
    </div>
  );
}
