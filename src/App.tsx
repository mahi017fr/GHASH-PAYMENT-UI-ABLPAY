/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  Bell,
  Sparkles,
  Award,
  LogOut,
  QrCode,
  MapPin,
  TrendingUp,
  X,
  Copy,
  Info,
  CheckCircle,
  HelpCircle,
  Briefcase
} from 'lucide-react';

import { UserProfile, Language, Transaction, MoneyRequest, Voucher, Notification } from './types';
import { MOCK_INITIAL_TRANSACTIONS, MOCK_MONEY_REQUESTS, DICTIONARY } from './data/mockData';

// import modular sub components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MerchantDashboard from './components/MerchantDashboard';
import TransactionModal from './components/TransactionModal';
import AddMoneyModal from './components/AddMoneyModal';
import AgentMapModal from './components/AgentMapModal';
import RightSidebar from './components/RightSidebar';

export default function App() {
  const [lang, setLang] = useState<Language>('EN');

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('ghash_dark_mode');
  }, []);

  const d = DICTIONARY[lang];

  // Core User state profile
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Mahi Rahman',
    phone: '01715424912',
    email: 'underagemahi@gmail.com',
    balance: 10450.50,
    merchantBalance: 32120.00,
    pin: '1234',
    avatar: '',
    isMerchant: false,
    merchantName: 'GHASH Foods & Retail',
    merchantCategory: 'E-commerce Delivery'
  });

  // Database lists
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('ghash_txn_db');
    return saved ? JSON.parse(saved) : MOCK_INITIAL_TRANSACTIONS;
  });

  const [moneyRequests, setMoneyRequests] = useState<MoneyRequest[]>(() => {
    const saved = localStorage.getItem('ghash_requests_db');
    return saved ? JSON.parse(saved) : MOCK_MONEY_REQUESTS;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('ghash_notif_db');
    return saved ? JSON.parse(saved) : [
      { id: 'n-1', title: 'Welcome to GHASH', body: 'Start transferring premium green secure P2P funds instantly!', time: '1 hr ago', isRead: false },
      { id: 'n-2', title: 'Aarong cashback discount', body: 'Shop at any Aarong outlet using GHASH pay and enjoy ৳200 cashback.', time: '2 hrs ago', isRead: false }
    ];
  });

  // Modal / Sidebar UI display states
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTxType, setActiveTxType] = useState<any | null>(null);
  const [prefillPhone, setPrefillPhone] = useState('');
  const [prefillAmount, setPrefillAmount] = useState<number | undefined>(undefined);
  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const [activeReceiptTx, setActiveReceiptTx] = useState<Transaction | null>(null);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileNameInput, setProfileNameInput] = useState(profile.name);
  const [profileEmailInput, setProfileEmailInput] = useState(profile.email);

  useEffect(() => {
    setProfileNameInput(profile.name);
    setProfileEmailInput(profile.email);
  }, [profile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileNameInput.trim()) return;
    setProfile(prev => ({
      ...prev,
      name: profileNameInput.trim(),
      email: profileEmailInput.trim()
    }));
    setIsProfileModalOpen(false);
    triggerToast('Profile updated successfully!', 'success');
  };
  
  // Custom Dynamic Alerts/Toasts
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info'>('success');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('ghash_txn_db', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('ghash_requests_db', JSON.stringify(moneyRequests));
  }, [moneyRequests]);

  useEffect(() => {
    localStorage.setItem('ghash_notif_db', JSON.stringify(notifications));
  }, [notifications]);

  // Show customized toasts
  const triggerToast = (msg: string, type: 'success' | 'info' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1. Send P2P / Recharge / Payment transaction actions
  const handleCompleteTransaction = (
    type: any,
    amount: number,
    phoneOrAccount: string,
    title: string,
    reference?: string,
    senderOrReceiver?: string
  ) => {
    // Generate transaction layout
    const charge = type === 'cash_out' ? amount * 0.015 : 0;
    const finalDeduction = amount + charge;
    const generatedTxId = 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();

    // Outflow calculations
    setProfile(prev => ({
      ...prev,
      balance: prev.balance - finalDeduction
    }));

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type,
      title,
      amount,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      reference: reference || 'Merchant payment',
      status: 'Completed',
      senderOrReceiver: senderOrReceiver || phoneOrAccount,
      phone: phoneOrAccount,
      transactionId: generatedTxId
    };

    setTransactions(prev => [newTx, ...prev]);

    // Push alert note
    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      title: `${title} Success`,
      body: `You successfully transferred ৳${amount} to ${senderOrReceiver || phoneOrAccount}. ID: ${generatedTxId}`,
      time: 'Just now',
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    triggerToast(`Transaction Successful! ৳${amount} sent.`, 'success');
  };

  // 2. Add Money flow success handler
  const handleAddMoneySuccess = (amount: number, bankOrMethodName: string) => {
    setProfile(prev => ({
      ...prev,
      balance: prev.balance + amount
    }));

    const generatedTxId = 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'add_money',
      title: 'Add Money Wallet',
      amount,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      reference: 'Direct Gateway load',
      status: 'Completed',
      senderOrReceiver: bankOrMethodName,
      phone: 'Gateway System',
      transactionId: generatedTxId
    };

    setTransactions(prev => [newTx, ...prev]);

    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      title: 'Add Money Successful',
      body: `Loaded ৳${amount} to your GHASH account via ${bankOrMethodName}.`,
      time: 'Just now',
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    setIsAddMoneyOpen(false);

    triggerToast(`Reload Successful! ৳${amount} added.`, 'success');
  };

  // 3. Accept/Decline requests from other users
  const handleAcceptRequest = (reqId: string, amount: number, senderName: string) => {
    if (amount > profile.balance) {
      triggerToast('Insufficient funds to approve request', 'info');
      return;
    }

    // Deduct personal money
    setProfile(prev => ({
      ...prev,
      balance: prev.balance - amount
    }));

    // update state of request Money
    setMoneyRequests(prev => prev.filter(r => r.id !== reqId));

    // add transaction log
    const generatedTxId = 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'send_money',
      title: 'Request Approved Pay',
      amount,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      reference: 'Repayment of request',
      status: 'Completed',
      senderOrReceiver: senderName,
      phone: 'Requested approval',
      transactionId: generatedTxId
    };

    setTransactions(prev => [newTx, ...prev]);

    triggerToast(`Money request from ${senderName} approved successfully!`, 'success');
  };

  const handleDeclineRequest = (reqId: string) => {
    setMoneyRequests(prev => prev.filter(r => r.id !== reqId));
    triggerToast('Money request declined.', 'info');
  };

  // 4. Merchant Dashboard specific balance receivers (interactive payment simulators)
  const handleAddMerchantBalance = (amount: number, clientName: string) => {
    setProfile(prev => ({
      ...prev,
      merchantBalance: prev.merchantBalance + amount
    }));

    const generatedTxId = 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'merchant_pay',
      title: 'Customer Payment Received',
      amount,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      reference: 'Store invoice payment',
      status: 'Completed',
      senderOrReceiver: clientName,
      phone: '017' + Math.floor(10000000 + Math.random() * 90000000),
      transactionId: generatedTxId
    };

    setTransactions(prev => [newTx, ...prev]);

    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      title: 'New Customer Payment',
      body: `Received ৳${amount} from ${clientName}. Transaction: ${generatedTxId}`,
      time: 'Just now',
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    triggerToast(`Received ৳${amount} BDT from customer!`, 'success');
  };

  const handleTransferMerchantToPersonal = (amount: number) => {
    setProfile(prev => ({
      ...prev,
      merchantBalance: prev.merchantBalance - amount,
      balance: prev.balance + amount
    }));

    const generatedTxId = 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'add_money',
      title: 'GHASH Store Payout',
      amount,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      reference: 'Internal transfer',
      status: 'Completed',
      senderOrReceiver: 'Merchant Wallet Payout',
      phone: profile.phone,
      transactionId: generatedTxId
    };

    setTransactions(prev => [newTx, ...prev]);
    triggerToast(`Payout of ৳${amount} completed to Personal wallet!`, 'success');
  };

  // UI trigger helpers
  const handleOpenService = (serviceId: string, prefillPh?: string, prefillAmt?: number) => {
    if (serviceId === 'add_money') {
      setIsAddMoneyOpen(true);
    } else {
      setPrefillPhone(prefillPh || '');
      setPrefillAmount(prefillAmt);
      setActiveTxType(serviceId);
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    triggerToast('All notifications read', 'success');
  };

  return (
    <div className="min-h-screen bg-[#faf9fa] text-stone-900 font-sans tracking-tight leading-relaxed selection:bg-orange-500 selection:text-white transition-colors duration-300">
      
      {/* Premium Orange & Amber Header Ribbon */}
      <header className="w-full bg-gradient-to-r from-orange-700 via-orange-600 to-amber-500 text-white py-4 px-4 md:px-8 border-b border-orange-200/20 flex justify-between items-center shadow-md select-none">
        {/* Brand Logo with stylish thin GHASH text */}
        <div className="flex items-center">
          <span className="text-2xl md:text-3xl font-light tracking-[0.25em] text-white uppercase select-none font-sans drop-shadow-xs">
            GHASH
          </span>
        </div>

        {/* English, বাংলা Switchers on top-right */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang('EN')}
            className={`px-4 py-1.5 text-[11.5px] font-extrabold rounded-full transition-all duration-300 shadow-xs cursor-pointer ${lang === 'EN' ? 'bg-orange-900 text-white border border-orange-700' : 'bg-transparent text-white border border-white/20 hover:bg-white/10'}`}
          >
            English
          </button>
          <button
            onClick={() => setLang('BN')}
            className={`px-4 py-1.5 text-[11.5px] font-extrabold rounded-full transition-all duration-300 shadow-xs cursor-pointer ${lang === 'BN' ? 'bg-orange-900 text-white border border-orange-700' : 'bg-transparent text-white border border-white/20 hover:bg-white/10'}`}
          >
            বাংলা
          </button>
        </div>
      </header>

      {/* Top Banner Alert Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 15, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="fixed top-20 inset-x-0 mx-auto z-50 w-full max-w-xs"
          >
            <div className={`p-4 rounded-full shadow-2xl border flex items-center justify-between text-xs font-bold gap-3 ${toastType === 'success' ? 'bg-orange-600 text-white border-orange-500' : 'bg-white text-stone-850 border-stone-200'}`}>
              <div className="flex items-center gap-2">
                <Sparkles size={16} className={toastType === 'success' ? 'text-white animate-pulse' : 'text-orange-650'} />
                <span>{toastMessage}</span>
              </div>
              <button onClick={() => setToastMessage(null)} className="p-0.5 rounded-full hover:bg-black/10">
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Structural Align Container for PC/Desktop & Mobiles */}
      <div className="w-full min-h-screen flex flex-col md:flex-row items-stretch">
        
        {/* PC Left static sidebar panel (Always visible on desktops / hidden on mobile) - Shifted completely to the left edge */}
        <div className="hidden md:block w-80 shrink-0 border-r border-orange-100/60 bg-white dark:bg-black dark:border-stone-800 transition-colors">
          <Sidebar
            profile={profile}
            setProfile={setProfile}
            lang={lang}
            setLang={setLang}
            notifications={notifications}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onOpenQR={() => setIsQRModalOpen(true)}
            onOpenMap={() => setIsMapOpen(true)}
            onOpenEditProfile={() => setIsProfileModalOpen(true)}
            isStatic={true}
            isOpen={true}
            onClose={() => {}}
          />
        </div>

        {/* Right Dashboard Content Side pane */}
        <div className="flex-1 min-w-0 flex flex-col gap-6 p-4 md:p-8 max-w-[1440px] mx-auto w-full">
          
          {/* Header Ribbon section (Simple/Clean for Mobiles) */}
          <div className="flex md:hidden justify-between items-center bg-white dark:bg-black border border-stone-200 dark:border-stone-800 p-4 rounded-3xl shadow-xs">
            <button
              id="sidebar-burger-btn"
              onClick={() => setIsSidebarOpen(true)}
              className="p-2.5 border border-stone-200 dark:border-stone-750 rounded-xl bg-stone-50 dark:bg-stone-800 text-indigo-950 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-700 transition relative cursor-pointer active:scale-95"
            >
              <Menu size={18} />
              {notifications.some(n => !n.isRead) && (
                <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500 border-2 border-white animate-pulse" />
              )}
            </button>
            <span className="text-sm font-extrabold text-stone-900 dark:text-stone-100 font-display tracking-widest uppercase">GHASH Web API</span>
            <button
              onClick={() => setIsQRModalOpen(true)}
              className="p-2.5 border border-stone-200 dark:border-stone-750 rounded-xl bg-stone-50 dark:bg-stone-800 text-indigo-950 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-700 transition-all duration-300 cursor-pointer active:scale-95"
            >
              <QrCode size={18} />
            </button>
          </div>

          {/* Central UI view dashboard section */}
          <main className="flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Main Dashboard Content */}
              <div className="lg:col-span-9 w-full space-y-6">
                <Dashboard
                  profile={profile}
                  lang={lang}
                  transactions={transactions}
                  moneyRequests={moneyRequests}
                  onOpenService={handleOpenService}
                  onOpenVoucher={setSelectedVoucher}
                  onAcceptRequest={handleAcceptRequest}
                  onDeclineRequest={handleDeclineRequest}
                  onOpenTransactionDetails={setActiveReceiptTx}
                  onOpenEditProfile={() => setIsProfileModalOpen(true)}
                />
              </div>

              {/* Right Column: Quick Summary & Offers Panel */}
              <div className="lg:col-span-3 w-full">
                <RightSidebar
                  profile={profile}
                  lang={lang}
                  transactions={transactions}
                  onOpenService={handleOpenService}
                  onOpenNotifications={() => setIsSidebarOpen(true)}
                />
              </div>
            </div>
          </main>

        </div>

      </div>

      {/* Sub Components Overlay Modals */}
      
      {/* 1. Profile Left Sidebar Menu (For Mobile Drawer) */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        profile={profile}
        setProfile={setProfile}
        lang={lang}
        setLang={setLang}
        notifications={notifications}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onOpenQR={() => { setIsSidebarOpen(false); setIsQRModalOpen(true); }}
        onOpenMap={() => { setIsSidebarOpen(false); setIsMapOpen(true); }}
        onOpenEditProfile={() => { setIsSidebarOpen(false); setIsProfileModalOpen(true); }}
      />

      {/* 2. Transaction Flow Modals (Send, Recharge etc) */}
      <AnimatePresence>
        {activeTxType && (
          <TransactionModal
            type={activeTxType}
            onClose={() => setActiveTxType(null)}
            profile={profile}
            lang={lang}
            onCompleteTransaction={handleCompleteTransaction}
            prefillPhone={prefillPhone}
            prefillAmount={prefillAmount}
          />
        )}
      </AnimatePresence>

      {/* 3. Add Money Loader Modal */}
      <AnimatePresence>
        {isAddMoneyOpen && (
          <AddMoneyModal
            isOpen={isAddMoneyOpen}
            onClose={() => setIsAddMoneyOpen(false)}
            onSuccess={handleAddMoneySuccess}
          />
        )}
      </AnimatePresence>

      {/* 4. Agents Location Map Locator Portal */}
      <AnimatePresence>
        {isMapOpen && (
          <AgentMapModal
            isOpen={isMapOpen}
            onClose={() => setIsMapOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* 5. Vouchers promo overlay modal card */}
      <AnimatePresence>
        {selectedVoucher && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`bg-gradient-to-br ${selectedVoucher.bgColor} text-stone-100 p-6 rounded-3xl w-full max-w-sm space-y-4 border border-white/10 relative overflow-hidden`}
            >
              <div className="absolute right-3 top-3">
                <button
                  onClick={() => setSelectedVoucher(null)}
                  className="p-1 rounded-full bg-black/25 text-white/80 hover:text-white"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] tracking-widest uppercase font-bold bg-white/20 px-2 py-0.5 rounded inline-block">GHASH Partner Offer</span>
                <h3 className="text-xl font-black">{selectedVoucher.merchantName}</h3>
                <h4 className="text-emerald-400 font-extrabold text-base">{selectedVoucher.discount}</h4>
              </div>

              <p className="text-xs text-stone-200 leading-snug">{selectedVoucher.description}</p>

              <div className="bg-black/30 p-3 rounded-2xl border border-white/5 flex justify-between items-center">
                <div>
                  <span className="text-[9px] text-white/50 block font-bold uppercase">Active Campaign Code</span>
                  <span className="font-mono text-sm tracking-wide text-white font-extrabold">{selectedVoucher.code}</span>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedVoucher.code);
                    triggerToast('Promo code copied!', 'success');
                  }}
                  className="bg-white text-stone-950 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-stone-100 transition"
                >
                  Copy Promo
                </button>
              </div>

              <div className="text-[9px] text-white/40 text-center">
                Simply pay using GHASH Pay and enter the copied coupon code checkout tags on partner webapps.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Dynamic detailed receipt modal for previous actions */}
      <AnimatePresence>
        {activeReceiptTx && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-stone-950 border border-orange-900/30 p-6 rounded-3xl w-full max-w-sm space-y-4 shadow-2xl relative"
            >
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => setActiveReceiptTx(null)}
                  className="p-1.5 rounded-full hover:bg-stone-900 text-stone-400 hover:text-orange-400 transition"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="text-center space-y-1">
                <div className="h-10 w-10 rounded-full bg-orange-500/10 text-orange-400 flex items-center justify-center text-xl font-bold mx-auto">৳</div>
                <h3 className="font-extrabold text-stone-100 text-base">Transaction Details</h3>
                <p className="text-[11px] text-stone-500 font-mono tracking-widest">{activeReceiptTx.transactionId}</p>
              </div>

              <div className="space-y-2 bg-stone-900/60 p-4 rounded-2xl border border-orange-950/10 text-xs font-semibold font-mono">
                <div className="flex justify-between border-b border-orange-950/10 pb-1.5">
                  <span className="text-stone-500">Service:</span>
                  <span className="text-stone-200 capitalize">{activeReceiptTx.type.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between border-b border-orange-950/10 pb-1.5">
                  <span className="text-stone-500">Holder Name:</span>
                  <span className="text-stone-200">{activeReceiptTx.senderOrReceiver}</span>
                </div>
                <div className="flex justify-between border-b border-orange-950/10 pb-1.5">
                  <span className="text-stone-500">Phone/Ac:</span>
                  <span className="text-stone-300">{activeReceiptTx.phone}</span>
                </div>
                <div className="flex justify-between border-b border-orange-950/10 pb-1.5">
                  <span className="text-stone-500">Reference:</span>
                  <span className="text-stone-300 truncate max-w-[120px]">{activeReceiptTx.reference || 'None'}</span>
                </div>
                <div className="flex justify-between border-b border-orange-950/10 pb-1.5">
                  <span className="text-stone-500">Timestamp:</span>
                  <span className="text-stone-400">{activeReceiptTx.date}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-sans">
                  <span className="text-stone-200 font-bold">Sum Deducted:</span>
                  <span className="text-orange-400 font-extrabold">৳{activeReceiptTx.amount} BDT</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => alert('PDF Invoice has been exported to local storage.')}
                  className="flex-1 py-2 bg-orange-500 hover:bg-orange-400 text-stone-950 font-bold rounded-xl text-xs flex justify-center items-center gap-1"
                >
                  Download Cash Invoice
                </button>
                <button
                  onClick={() => setActiveReceiptTx(null)}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-850 rounded-xl text-xs text-stone-400"
                >
                  Close Receipt
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. Display dynamic Store/Receive Personal QR Code modal */}
      <AnimatePresence>
        {isQRModalOpen && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-stone-950 border border-orange-900/30 p-6 rounded-3xl w-full max-w-sm space-y-4 text-center text-stone-200 relative"
            >
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => setIsQRModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-stone-900 text-stone-400"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] bg-orange-500/10 font-black text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Secure Wallet QR ID
                </span>
                <h3 className="font-extrabold text-stone-100 text-base">{profile.isMerchant ? profile.merchantName : profile.name}</h3>
                <p className="text-xs text-stone-500 font-mono">{profile.phone}</p>
              </div>

              {/* Real QR graphic mapping */}
              <div className="bg-white p-3 rounded-2xl border border-stone-850 inline-block">
                <div className="h-44 w-44 bg-stone-50 border border-stone-200 relative p-1 flex flex-col justify-center items-center">
                  <div className="grid grid-cols-6 gap-1 opacity-8 w-full h-full">
                    {Array.from({ length: 36 }).map((_, i) => (
                      <div key={i} className={`rounded-sm ${i % 4 === 0 || i % 6 === 2 || (i > 10 && i < 18) ? 'bg-stone-900' : 'bg-transparent'}`} />
                    ))}
                  </div>
                  {/* Central emblem tag */}
                  <div className="absolute inset-0 bg-white/90 flex flex-col justify-center items-center p-2 rounded">
                    <div className="h-8 w-8 bg-orange-500 text-stone-950 rounded flex items-center justify-center font-black text-xs">
                      G
                    </div>
                    <span className="text-[9px] uppercase tracking-wider text-orange-800 font-black mt-2">GHASH PAY SCAN</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-stone-500">
                Show this code to other GHASH wallets to receive P2P transfers, Merchant payments, or money request clearances instantly.
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(profile.phone);
                  triggerToast('Phone number copied to clipboard!', 'success');
                }}
                className="w-full py-2 bg-stone-900 hover:bg-stone-850 text-stone-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1 border border-orange-950/20"
              >
                Copy My Number String
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 8. Profile Edit Overlay Modal */}
      <AnimatePresence>
        {isProfileModalOpen && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" id="profile-edit-modal">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-black border border-stone-200 dark:border-stone-850 p-6 rounded-3xl w-full max-w-sm space-y-4 shadow-2xl relative text-stone-900 dark:text-stone-100"
            >
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => setIsProfileModalOpen(false)}
                  className="p-1 rounded-full hover:bg-stone-100 dark:hover:bg-stone-900 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-1.5 pb-2 border-b border-stone-100 dark:border-stone-850">
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base font-display">Edit Profile Contacts</h3>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 font-semibold">Update your display info name and email address</p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div>
                  <label className="text-[9px] text-stone-505 dark:text-stone-400 font-black uppercase block mb-1">Display Username Name</label>
                  <input
                    type="text"
                    required
                    value={profileNameInput}
                    onChange={(e) => setProfileNameInput(e.target.value)}
                    className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-850 dark:text-white focus:outline-none focus:border-indigo-600 font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[9px] text-stone-505 dark:text-stone-400 font-black uppercase block mb-1">Private Email ID Address</label>
                  <input
                    type="email"
                    required
                    value={profileEmailInput}
                    onChange={(e) => setProfileEmailInput(e.target.value)}
                    className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-850 dark:text-white focus:outline-none focus:border-indigo-600 font-semibold"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-indigo-950 dark:bg-stone-900 text-white font-extrabold text-xs rounded-xl hover:bg-stone-900 dark:hover:bg-stone-800 transition active:scale-95 cursor-pointer shadow-sm"
                  >
                    Save Options
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsProfileModalOpen(false)}
                    className="px-4 py-2 bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 font-semibold text-xs rounded-xl hover:bg-stone-200 dark:hover:bg-stone-900 cursor-pointer"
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
