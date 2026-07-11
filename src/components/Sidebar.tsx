/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Home,
  Wallet,
  Inbox,
  Bell,
  Headphones,
  Lock,
  LogOut,
  ChevronRight,
  RefreshCw,
  Link2,
  Loader2,
  CheckCircle,
  MessageSquare,
  HelpCircle,
  ShieldCheck,
  Gift
} from 'lucide-react';
import { UserProfile, Language, Notification } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  lang: Language;
  setLang: (lang: Language) => void;
  notifications: Notification[];
  onMarkAllRead: () => void;
  onOpenQR: () => void;
  onOpenMap: () => void;
  onOpenEditProfile?: () => void;
  isStatic?: boolean;
}

export default function Sidebar({
  isOpen,
  onClose,
  profile,
  setProfile,
  lang,
  setLang,
  notifications,
  onMarkAllRead,
  onOpenQR,
  onOpenMap,
  onOpenEditProfile,
  isStatic = false
}: SidebarProps) {
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  
  // Custom Modals states
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isLimitationOpen, setIsLimitationOpen] = useState(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [isOffersOpen, setIsOffersOpen] = useState(false);
  
  // EVM Wallet connection state (backed by localStorage)
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStep, setConnectionStep] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');

  // Support Live Chat state
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; time: string }>>([
    { sender: 'bot', text: 'Hello! Welcome to GHASH Support Center. How can we help you today?', time: '12:00' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);

  useEffect(() => {
    const savedWallet = localStorage.getItem('ghash_evm_wallet');
    if (savedWallet) {
      setWalletConnected(true);
      setWalletAddress(savedWallet);
    }
  }, []);

  const isBN = lang === 'BN';
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Handle EVM Wallet connection simulation
  const handleConnectWallet = (provider: string) => {
    setSelectedProvider(provider);
    setIsConnecting(true);
    setConnectionStep('Initializing provider...');
    
    setTimeout(() => {
      setConnectionStep('Requesting account access...');
      setTimeout(() => {
        setConnectionStep('Resolving Web3 identities...');
        setTimeout(() => {
          const mockAddress = '0x' + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('');
          localStorage.setItem('ghash_evm_wallet', mockAddress);
          setWalletAddress(mockAddress);
          setWalletConnected(true);
          setIsConnecting(false);
          setConnectionStep('');
          alert(isBN ? 'EVM ওয়ালেট সফলভাবে সংযুক্ত হয়েছে!' : 'EVM Wallet successfully connected!');
        }, 1200);
      }, 1000);
    }, 800);
  };

  const handleDisconnectWallet = () => {
    localStorage.removeItem('ghash_evm_wallet');
    setWalletConnected(false);
    setWalletAddress('');
    setIsWalletModalOpen(false);
    alert(isBN ? 'ইভিএম ওয়ালেট ডিসকানেক্ট করা হয়েছে।' : 'EVM Wallet disconnected.');
  };

  // Handle Support message submission
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg, time: now }]);
    setChatInput('');
    setIsBotTyping(true);

    // Context-aware simulated responder
    setTimeout(() => {
      let botResponse = "Thank you for sharing. Our agents have been notified of your query and will reply shortly.";
      const query = userMsg.toLowerCase();
      
      if (query.includes('deposit') || query.includes('money') || query.includes('taka') || query.includes('টাকা')) {
        botResponse = isBN 
          ? "ডিপোজিট বা অ্যাড মানি করতে আপনার ড্যাশবোর্ডে গিয়ে 'Deposit Money' বাটনে ক্লিক করুন। আপনি যেকোনো ব্যাংক বা ইভিএম ওয়ালেট থেকেও সরাসরি ব্যালেন্স যোগ করতে পারবেন।" 
          : "To deposit money, click the 'Deposit Money' button on your main dashboard card. You can add funds via secure credit, bank transfer, or directly from your connected EVM wallet.";
      } else if (query.includes('evm') || query.includes('wallet') || query.includes('connect') || query.includes('ওয়ালেট')) {
        botResponse = isBN 
          ? "GHASH ইভিএম ওয়ালেট ফিচারের মাধ্যমে আপনি আপনার ডিজিটাল ওয়ালেট সংযুক্ত করে ক্রিপ্টো সম্পদ বা ডিজিটাল অর্থ সরাসরি কনভার্ট করতে পারেন। সাইডবারে 'Connect EVM Wallet' ব্যবহার করে কানেক্ট করুন।" 
          : "With the custom EVM integration, you can link your Web3 wallet (MetaMask/Trust Wallet) to perform decentralized asset conversions to BDT. Use the 'Connect EVM Wallet' option in your sidebar.";
      } else if (query.includes('limit') || query.includes('limitation') || query.includes('সীমা')) {
        botResponse = isBN
          ? "আপনার অ্যাকাউন্ট টাইপ অনুযায়ী প্রতিদিনের সীমা দেখতে আমাদের সাইডবার মেনু থেকে 'LIMITATION' অপশনে ক্লিক করুন।"
          : "You can view complete transactional thresholds and daily limits by selecting 'LIMITATION' from our sidebar menu.";
      }

      setChatMessages(prev => [...prev, { sender: 'bot', text: botResponse, time: now }]);
      setIsBotTyping(false);
    }, 1200);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-black text-stone-900 dark:text-stone-100 border-r border-orange-100/60 dark:border-stone-855 shadow-sm relative justify-between transition-colors">
      
      {/* Upper Area containing menu options */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        
        <div className="space-y-1.5">
          {/* Home Option */}
          <button
            onClick={() => {
              if (!isStatic) onClose();
            }}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-stone-950 transition duration-200 text-left cursor-pointer group shadow-md shadow-orange-500/10 border-none"
          >
            <div className="flex items-center gap-3.5">
              <Home size={17} className="text-stone-950 stroke-[2.5px]" />
              <span className="text-xs font-black tracking-wide font-display text-stone-950">
                {isBN ? 'হোম' : 'HOME'}
              </span>
            </div>
            <ChevronRight size={13} className="text-stone-950 group-hover:translate-x-0.5 transition" />
          </button>

          {/* My GHASH Link option */}
          <button
            onClick={() => alert(isBN ? 'মোবাইল রিচার্জ ও GHASH প্রিমিয়াম ওয়ালেট সক্রিয় আছে।' : 'My GHASH utility is loaded with active digital sandbox limits.')}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-stone-200 text-stone-800 hover:bg-stone-50 transition duration-200 text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3.5">
              <Wallet size={17} className="text-black" />
              <span className="text-xs font-extrabold text-black">{isBN ? 'আমার GHASH' : 'My GHASH'}</span>
            </div>
            <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
          </button>

          {/* INBOX option */}
          <button
            onClick={() => setIsInboxOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-stone-200 text-stone-800 hover:bg-stone-50 transition duration-200 text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3.5">
              <Inbox size={17} className="text-black" />
              <span className="text-xs font-extrabold text-black">{isBN ? 'ইনবক্স' : 'INBOX'}</span>
            </div>
            <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
          </button>

          {/* OFFERS BUNDLE option */}
          <button
            onClick={() => setIsOffersOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-stone-200 text-stone-800 hover:bg-stone-50 transition duration-200 text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3.5">
              <Gift size={17} className="text-black" />
              <span className="text-xs font-extrabold text-black">{isBN ? 'অফার বান্ডেল' : 'OFFERS BUNDLE'}</span>
            </div>
            <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
          </button>

          {/* Notification / Inbox option */}
          <button
            onClick={() => setShowNotificationCenter(!showNotificationCenter)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-stone-200 text-stone-800 hover:bg-stone-50 transition duration-200 text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <Bell size={17} className="text-black" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-650" />
                )}
              </div>
              <span className="text-xs font-extrabold text-black">{isBN ? 'বিজ্ঞপ্তি' : 'Notification'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              {unreadCount > 0 && (
                <span className="text-[8.5px] bg-red-500 text-white font-extrabold px-1.5 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
              <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
            </div>
          </button>

          {/* LIMITATION Option */}
          <button
            onClick={() => setIsLimitationOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-stone-200 text-stone-800 hover:bg-stone-50 transition duration-200 text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3.5">
              <Lock size={17} className="text-black" />
              <span className="text-xs font-extrabold text-black">{isBN ? 'সীমাবদ্ধতা (লিমিট)' : 'LIMITATION'}</span>
            </div>
            <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
          </button>

          {/* SUPPORT Option */}
          <button
            onClick={() => setIsSupportOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-stone-200 text-stone-800 hover:bg-stone-50 transition duration-200 text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3.5">
              <Headphones size={17} className="text-black" />
              <span className="text-xs font-extrabold text-black">{isBN ? 'সহায়তা (সাপোর্ট)' : 'SUPPORT'}</span>
            </div>
            <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
          </button>
        </div>

        {/* EVM Wallet connection state block */}
        <div className="pt-4 border-t border-stone-100">
          {walletConnected ? (
            <div className="bg-gradient-to-br from-orange-500/10 to-amber-500/5 dark:from-stone-850/50 dark:to-stone-900/50 border border-orange-200 dark:border-stone-800 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase text-orange-800 dark:text-orange-400 tracking-wider flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-ping" />
                  EVM Connected
                </span>
                <button
                  onClick={handleDisconnectWallet}
                  className="text-[9px] font-black text-rose-600 hover:text-rose-700 bg-rose-50 dark:bg-stone-800 px-2 py-1 rounded-lg border border-rose-200 dark:border-stone-700 cursor-pointer"
                >
                  {isBN ? 'ডিসকানেক্ট' : 'Disconnect'}
                </button>
              </div>
              <div className="font-mono text-[10px] text-stone-800 dark:text-white font-semibold truncate bg-white/70 dark:bg-stone-800/80 px-2 py-1 rounded-lg border border-orange-100 dark:border-stone-750">
                {walletAddress}
              </div>
              <p className="text-[8.5px] text-stone-500 dark:text-stone-300 font-semibold">
                {isBN ? 'স্মার্ট ওয়ালেট গেটওয়ে সক্রিয়। আপনার ব্লাকচেইন অ্যাসেট কনভার্ট করা সম্ভব।' : 'Smart gateway active. Decentralized asset conversion is supported.'}
              </p>
            </div>
          ) : (
            <button
              onClick={() => setIsWalletModalOpen(true)}
              className="w-full relative overflow-hidden group rounded-2xl p-3 bg-orange-500 hover:bg-orange-400 text-stone-950 transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-orange-500/10 active:scale-98 border-none"
            >
              <Link2 size={14} className="text-stone-950" />
              <span className="text-[10.5px] font-black tracking-wider uppercase text-stone-950">
                {isBN ? 'ইভিএম ওয়ালেট কানেক্ট' : 'Connect EVM Wallet'}
              </span>
            </button>
          )}
        </div>

        {/* Notification Drawer List nested */}
        <AnimatePresence>
          {showNotificationCenter && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#fafafa] border border-stone-200 rounded-2xl p-3 mt-2 space-y-2.5"
            >
              <div className="flex justify-between items-center border-b border-stone-200/50 pb-1.5">
                <span className="text-[10px] font-extrabold uppercase text-stone-500 tracking-wider">
                  {isBN ? 'বিজ্ঞপ্তি' : 'Notifications'}
                </span>
                <button
                  onClick={onMarkAllRead}
                  className="text-[9px] text-orange-600 hover:underline font-bold"
                >
                  {isBN ? 'সব মুছে দিন' : 'Clear All'}
                </button>
              </div>
              <div className="max-h-36 overflow-y-auto space-y-2 divide-y divide-stone-100 pr-1">
                {notifications.length === 0 ? (
                  <div className="text-[10px] text-stone-400 text-center py-4">No alert logs</div>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className="pt-2 text-[10px] space-y-0.5">
                      <p className="font-extrabold text-stone-800">{n.title}</p>
                      <p className="text-stone-500 text-[9px] leading-tight">{n.body}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* 4. GHASH UTILITY BOTTOM ROW RESET OR RELOADING */}
      <div className="p-4 border-t border-orange-100/40 dark:border-stone-800 bg-[#fffbf8] dark:bg-stone-900/50 flex justify-between items-center text-[10.5px] text-stone-500">
        <span className="font-bold flex items-center gap-1 dark:text-stone-400">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
          GHASH Web Sandbox
        </span>
        <button
          onClick={() => {
            setProfile(p => ({ ...p, balance: 100000.00 }));
            alert('Digital wallet balance restored to peak ৳100,000.00 dynamically!');
          }}
          className="flex items-center gap-1.5 text-orange-600 hover:text-orange-700 font-bold cursor-pointer"
        >
          <LogOut size={11} />
          {isBN ? 'রিসেট ব্যালেন্স' : 'Reset Wallet'}
        </button>
      </div>

      {/* ==================== OVERLAYS MODALS INLINE FOR MODULARITY ==================== */}

      {/* Inbox Modal */}
      <AnimatePresence>
        {isInboxOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsInboxOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md bg-white dark:bg-black text-stone-900 dark:text-stone-100 rounded-3xl overflow-hidden shadow-2xl border border-orange-100 dark:border-stone-850"
            >
              <div className="bg-gradient-to-r from-orange-950 to-orange-900 text-white p-5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Inbox size={16} className="text-orange-400" />
                  <div>
                    <h3 className="text-sm font-black tracking-wide uppercase">
                      {isBN ? 'ইনবক্স' : 'INBOX MESSAGES'}
                    </h3>
                    <p className="text-[10px] text-orange-200/85">
                      {isBN ? 'আপনার সাম্প্রতিক বার্তা এবং নোটিশ সমূহ' : 'Your recent messages and official announcements'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsInboxOpen(false)}
                  className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="p-5 space-y-3 max-h-[380px] overflow-y-auto">
                {[
                  { id: 1, title: isBN ? 'নতুন ক্যাশব্যাক অফার!' : 'New Cashback Active!', body: isBN ? 'সেন্ড মানি করলেই ১০% ক্যাশব্যাক সরাসরি ওয়ালেটে।' : 'Get 10% instant cashback on your first Send Money of the week.', date: '23 June 2026', type: 'Promo' },
                  { id: 2, title: isBN ? 'ওয়ালেট সিকিউরিটি আপডেট' : 'Wallet Security Verification', body: isBN ? 'আপনার পাসওয়ার্ড বা পিন কোড কারো সাথে শেয়ার করবেন না।' : 'Never share your 5-digit security PIN or OTP with anyone.', date: '22 June 2026', type: 'Security' },
                  { id: 3, title: isBN ? 'সফল ওয়ালেট রিসেট' : 'Sandbox Reset Success', body: isBN ? 'আপনার টেস্ট ওয়ালেট ব্যালেন্স সফলভাবে রিসেট করা হয়েছে।' : 'Your sandbox testing wallet was successfully initialized with ৳100,000.', date: '21 June 2026', type: 'System' }
                ].map((msg) => (
                  <div key={msg.id} className="p-3.5 bg-stone-50 dark:bg-stone-850 hover:bg-orange-50/10 dark:hover:bg-stone-800 border border-stone-200/60 dark:border-stone-800 rounded-2xl transition space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <span className={`text-[8.5px] px-1.5 py-0.5 rounded-md font-extrabold tracking-wide uppercase ${
                        msg.type === 'Promo' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                        msg.type === 'Security' ? 'bg-red-50 text-red-600 border border-red-200' :
                        'bg-orange-50 text-orange-700 border border-orange-200'
                      }`}>
                        {msg.type}
                      </span>
                      <span className="text-[8.5px] font-mono text-stone-400">{msg.date}</span>
                    </div>
                    <h4 className="text-xs font-black text-stone-850 dark:text-white mt-1">{msg.title}</h4>
                    <p className="text-[10px] text-stone-500 dark:text-stone-300 font-semibold leading-relaxed">{msg.body}</p>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-stone-50 dark:bg-stone-950 border-t border-stone-200 dark:border-stone-850 flex justify-end">
                <button
                  onClick={() => setIsInboxOpen(false)}
                  className="px-5 py-2 bg-orange-950 text-white rounded-xl text-xs font-black hover:bg-orange-900 cursor-pointer transition"
                >
                  {isBN ? 'বন্ধ করুন' : 'Dismiss'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Offers Bundle Modal */}
      <AnimatePresence>
        {isOffersOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOffersOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md bg-white dark:bg-black text-stone-900 dark:text-stone-100 rounded-3xl overflow-hidden shadow-2xl border border-orange-100 dark:border-stone-850"
            >
              <div className="bg-gradient-to-r from-orange-950 to-orange-900 text-white p-5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Gift size={16} className="text-orange-400" />
                  <div>
                    <h3 className="text-sm font-black tracking-wide uppercase">
                      {isBN ? 'অফার বান্ডেল' : 'OFFERS & VOUCHERS'}
                    </h3>
                    <p className="text-[10px] text-orange-200/85">
                      {isBN ? 'চলমান ক্যাশব্যাক এবং ডিসকাউন্ট ভাউচার সমূহ' : 'Active cashback deals and merchant promo vouchers'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOffersOpen(false)}
                  className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="p-5 space-y-3.5 max-h-[380px] overflow-y-auto">
                {[
                  { id: 1, merchant: 'Foodpanda', discount: isBN ? '৳১০০ অফ' : '৳100 Off', minSpend: isBN ? '৳৩০০' : '৳300', code: 'GHASHFOOD100', desc: isBN ? 'GHASH ওয়ালেট পেমেন্টে প্রযোজ্য' : 'Valid on payment using GHASH wallet' },
                  { id: 2, merchant: 'Daraz BD', discount: isBN ? '১৫% ক্যাশব্যাক' : '15% Cashback', minSpend: isBN ? '৳১,০০০' : '৳1,000', code: 'GHASHDARAZ15', desc: isBN ? 'সর্বোচ্চ ক্যাশব্যাক ৳২৫০ পর্যন্ত' : 'Maximum cashback up to ৳250' },
                  { id: 3, merchant: 'Pathao Ride', discount: isBN ? '২০% ডিসকাউন্ট' : '20% Discount', minSpend: 'None', code: 'GHASHRIDE20', desc: isBN ? 'সর্বোচ্চ ৩টি রাইডে প্রযোজ্য' : 'Valid on up to 3 bike or car rides' },
                  { id: 4, merchant: 'Star Cineplex', discount: isBN ? '১টি টিকিট কিনলে ১টি ফ্রি' : 'Buy 1 Get 1', minSpend: '2 Tickets', code: 'GHASHMOVIES', desc: isBN ? 'প্রিমিয়াম সীট বুকিংয়ে প্রযোজ্য' : 'Applicable on premium seat bookings' }
                ].map((off) => (
                  <div key={off.id} className="p-4 bg-stone-50 dark:bg-stone-850 hover:bg-orange-50/10 dark:hover:bg-stone-800 border border-stone-200/60 dark:border-stone-800 rounded-2xl transition space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-black text-orange-950 dark:text-white uppercase tracking-wide">{off.merchant}</h4>
                      <span className="text-[9px] bg-orange-50 text-orange-700 font-extrabold px-2 py-0.5 rounded-lg border border-orange-150">
                        {off.discount}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-500 dark:text-stone-300 font-semibold">{off.desc}</p>
                    <div className="pt-1.5 flex justify-between items-center border-t border-stone-200/40 dark:border-stone-800">
                      <div className="text-[9px] text-stone-400 font-semibold">
                        {isBN ? 'সর্বনিম্ন খরচ: ' : 'Min spend: '} <span className="font-bold text-stone-600 dark:text-white">{off.minSpend}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-mono bg-white dark:bg-stone-800 px-2 py-1 rounded border border-stone-200 dark:border-stone-750 font-extrabold text-orange-900 dark:text-white select-all">
                          {off.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(off.code);
                            alert(isBN ? 'কোড কপি করা হয়েছে!' : 'Promo code copied to clipboard!');
                          }}
                          className="text-[9.5px] font-black text-orange-600 hover:text-orange-700 cursor-pointer"
                        >
                          {isBN ? 'কপি' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-stone-50 dark:bg-stone-950 border-t border-stone-200 dark:border-stone-850 flex justify-end">
                <button
                  onClick={() => setIsOffersOpen(false)}
                  className="px-5 py-2 bg-orange-950 text-white rounded-xl text-xs font-black hover:bg-orange-900 cursor-pointer transition"
                >
                  {isBN ? 'ঠিক আছে' : 'Dismiss'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 1. LIMITATION MODAL */}
      <AnimatePresence>
        {isLimitationOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLimitationOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md bg-white dark:bg-black text-stone-900 dark:text-stone-100 rounded-3xl overflow-hidden shadow-2xl border border-orange-100 dark:border-stone-850"
            >
              <div className="bg-gradient-to-r from-orange-950 to-orange-900 text-white p-5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Lock size={16} className="text-orange-400" />
                  <div>
                    <h3 className="text-sm font-black tracking-wide uppercase">
                      {isBN ? 'লেনদেনের সীমাবদ্ধতা' : 'TRANSACTION LIMITS'}
                    </h3>
                    <p className="text-[10px] text-orange-200/85">
                      {isBN ? 'প্রতিদিনের লেনদেনের সর্বোচ্চ সীমা' : 'Daily transaction boundaries'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsLimitationOpen(false)}
                  className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="p-5 space-y-4 max-h-[380px] overflow-y-auto">
                {/* Send Money limits */}
                <div className="space-y-1.5 bg-[#fffbf8] dark:bg-stone-850 p-3 rounded-2xl border border-orange-100/60 dark:border-stone-800">
                  <div className="flex justify-between items-center text-xs font-black text-stone-800 dark:text-white">
                    <span>{isBN ? 'সেন্ড মানি (Send Money)' : 'Send Money'}</span>
                    <span className="text-orange-600 dark:text-orange-400">৳২৫,০০০ / {isBN ? 'দৈনিক' : 'Daily'}</span>
                  </div>
                  <div className="h-2 w-full bg-stone-150 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" style={{ width: '45%' }} />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-stone-450 dark:text-stone-300 font-bold">
                    <span>{isBN ? 'ব্যবহৃত: ৳১১,২৫০' : 'Used: ৳11,250'}</span>
                    <span>{isBN ? 'অবশিষ্ট: ৳১৩,৭৫০' : 'Remaining: ৳13,750'}</span>
                  </div>
                </div>

                {/* Cash Out limits */}
                <div className="space-y-1.5 bg-[#fffbf8] dark:bg-stone-850 p-3 rounded-2xl border border-orange-100/60 dark:border-stone-800">
                  <div className="flex justify-between items-center text-xs font-black text-stone-800 dark:text-white">
                    <span>{isBN ? 'ক্যাশ আউট (Cash Out)' : 'Cash Out'}</span>
                    <span className="text-orange-600 dark:text-orange-400">৳২৫,০০০ / {isBN ? 'দৈনিক' : 'Daily'}</span>
                  </div>
                  <div className="h-2 w-full bg-stone-150 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" style={{ width: '10%' }} />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-stone-450 dark:text-stone-300 font-bold">
                    <span>{isBN ? 'ব্যবহৃত: ৳২,৫০০' : 'Used: ৳2,500'}</span>
                    <span>{isBN ? 'অবশিষ্ট: ৳২২,৫০০' : 'Remaining: ৳22,500'}</span>
                  </div>
                </div>

                {/* Mobile Recharge limits */}
                <div className="space-y-1.5 bg-[#fffbf8] dark:bg-stone-850 p-3 rounded-2xl border border-orange-100/60 dark:border-stone-800">
                  <div className="flex justify-between items-center text-xs font-black text-stone-800 dark:text-white">
                    <span>{isBN ? 'মোবাইল রিচার্জ (Mobile Recharge)' : 'Mobile Recharge'}</span>
                    <span className="text-orange-600 dark:text-orange-400">৳১০,০০০ / {isBN ? 'দৈনিক' : 'Daily'}</span>
                  </div>
                  <div className="h-2 w-full bg-stone-150 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" style={{ width: '80%' }} />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-stone-450 dark:text-stone-300 font-bold">
                    <span>{isBN ? 'ব্যবহৃত: ৳৮,০০০' : 'Used: ৳8,000'}</span>
                    <span>{isBN ? 'অবশিষ্ট: ৳২,০০০' : 'Remaining: ৳2,000'}</span>
                  </div>
                </div>

                {/* EVM Swap limits */}
                <div className="space-y-1.5 bg-[#fffbf8] dark:bg-stone-850 p-3 rounded-2xl border border-orange-100/60 dark:border-stone-800">
                  <div className="flex justify-between items-center text-xs font-black text-stone-800 dark:text-white">
                    <span>{isBN ? 'ইভিএম কনভারশন (EVM Swap)' : 'EVM Conversion'}</span>
                    <span className="text-orange-600 dark:text-orange-400">$৫,০০০ / {isBN ? 'দৈনিক' : 'Daily'}</span>
                  </div>
                  <div className="h-2 w-full bg-stone-150 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" style={{ width: '0%' }} />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-stone-450 dark:text-stone-300 font-bold">
                    <span>{isBN ? 'ব্যবহৃত: $০.০০' : 'Used: $0.00'}</span>
                    <span>{isBN ? 'অবশিষ্ট: $৫,০০০' : 'Remaining: $5,000'}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-stone-50 dark:bg-stone-950 border-t border-stone-200 dark:border-stone-850 flex justify-end">
                <button
                  onClick={() => setIsLimitationOpen(false)}
                  className="px-5 py-2 bg-orange-950 text-white rounded-xl text-xs font-black hover:bg-orange-900 cursor-pointer transition"
                >
                  {isBN ? 'ঠিক আছে' : 'Dismiss'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. SUPPORT MODAL (Live Chat Simulation) */}
      <AnimatePresence>
        {isSupportOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSupportOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md bg-white dark:bg-black text-stone-900 dark:text-stone-100 rounded-3xl overflow-hidden shadow-2xl border border-orange-100 dark:border-stone-850"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-4 flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 bg-white/10 rounded-full flex items-center justify-center">
                    <Headphones size={15} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black tracking-wider uppercase">
                      {isBN ? 'GHASH সাহায্যকারী' : 'GHASH Support Bot'}
                    </h3>
                    <p className="text-[8.5px] text-orange-50 flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-400 animate-pulse" />
                      {isBN ? 'এজেন্ট সক্রিয়' : 'Online & Ready to Assist'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSupportOpen(false)}
                  className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Chat messages */}
              <div className="p-4 h-[280px] overflow-y-auto bg-stone-50/80 dark:bg-stone-950/80 space-y-3 scrollbar-thin">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs font-semibold leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-br-none shadow-3xs'
                          : 'bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-800 text-stone-850 dark:text-white rounded-bl-none shadow-3xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[8px] text-stone-400 dark:text-stone-300 font-medium mt-1 px-1">{msg.time}</span>
                  </div>
                ))}

                {isBotTyping && (
                  <div className="flex items-center gap-1.5 bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-800 p-2.5 rounded-2xl rounded-bl-none max-w-[60px] shadow-3xs">
                    <span className="h-1.5 w-1.5 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="h-1.5 w-1.5 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="h-1.5 w-1.5 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                )}
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-stone-150 dark:border-stone-800 flex gap-2 bg-white dark:bg-stone-900">
                <input
                  type="text"
                  placeholder={isBN ? 'এখানে লিখুন...' : 'Type your query here...'}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-750 rounded-xl px-3 py-2 focus:outline-none focus:border-orange-500 font-semibold text-stone-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-950 text-white rounded-xl text-xs font-black hover:bg-orange-900 cursor-pointer active:scale-95 transition"
                >
                  {isBN ? 'পাঠান' : 'Send'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. CONNECT EVM WALLET PROVIDER MODAL */}
      <AnimatePresence>
        {isWalletModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWalletModalOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-black rounded-3xl overflow-hidden shadow-2xl border border-orange-100 dark:border-stone-850 text-stone-900 dark:text-stone-100"
            >
              <div className="bg-stone-50 border-b border-stone-100 p-5 flex justify-between items-center text-stone-900">
                <div className="flex items-center gap-2">
                  <Link2 size={16} className="text-black" />
                  <div>
                    <h3 className="text-xs font-black tracking-wider uppercase text-stone-900">
                      {isBN ? 'ওয়ালেট সিলেক্ট করুন' : 'CONNECT EVM WALLET'}
                    </h3>
                    <p className="text-[8.5px] text-stone-500 font-semibold">
                      {isBN ? 'যেকোনো উপযুক্ত প্রোভাইডার নির্বাচন করুন' : 'Select your Web3 provider'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsWalletModalOpen(false)}
                  className="h-8 w-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 cursor-pointer"
                >
                  <X size={15} className="text-black" />
                </button>
              </div>

              <div className="p-5 space-y-3">
                {isConnecting ? (
                  <div className="py-8 flex flex-col items-center justify-center space-y-4">
                    <Loader2 size={32} className="text-orange-600 animate-spin" />
                    <div className="text-center space-y-1">
                      <p className="text-xs font-black text-stone-850 dark:text-white uppercase tracking-widest">{selectedProvider}</p>
                      <p className="text-[10px] text-stone-500 dark:text-stone-300 font-semibold animate-pulse">{connectionStep}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* MetaMask option */}
                    <button
                      onClick={() => handleConnectWallet('MetaMask')}
                      className="w-full p-3.5 bg-stone-50 dark:bg-stone-950 hover:bg-orange-50/20 dark:hover:bg-stone-900 border border-stone-200 dark:border-stone-850 hover:border-orange-200 rounded-2xl flex items-center justify-between group transition duration-200 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img 
                          src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg" 
                          alt="MetaMask" 
                          className="h-6 w-6 object-contain"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h4 className="text-xs font-black text-stone-850 dark:text-white">MetaMask</h4>
                          <p className="text-[8.5px] text-stone-450 dark:text-stone-400 font-semibold">{isBN ? 'মোবাইল বা এক্সটেনশন' : 'Standard Web3 Identity'}</p>
                        </div>
                      </div>
                      <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
                    </button>

                    {/* Trust Wallet option */}
                    <button
                      onClick={() => handleConnectWallet('Trust Wallet')}
                      className="w-full p-3.5 bg-stone-50 dark:bg-stone-950 hover:bg-orange-50/20 dark:hover:bg-stone-900 border border-stone-200 dark:border-stone-850 hover:border-orange-200 rounded-2xl flex items-center justify-between group transition duration-200 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-6 w-6 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                          T
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-stone-850 dark:text-white">Trust Wallet</h4>
                          <p className="text-[8.5px] text-stone-450 dark:text-stone-400 font-semibold">{isBN ? 'ক্রিপ্টো ও dApps সুরক্ষিত রাখুন' : 'Secure Multi-Coin Wallet'}</p>
                        </div>
                      </div>
                      <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
                    </button>

                    {/* Coinbase Wallet option */}
                    <button
                      onClick={() => handleConnectWallet('Coinbase Wallet')}
                      className="w-full p-3.5 bg-stone-50 dark:bg-stone-950 hover:bg-orange-50/20 dark:hover:bg-stone-900 border border-stone-200 dark:border-stone-850 hover:border-orange-200 rounded-2xl flex items-center justify-between group transition duration-200 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-6 w-6 bg-blue-700 rounded-full flex items-center justify-center text-white font-extrabold text-[10px]">
                          C
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-stone-850 dark:text-white">Coinbase Wallet</h4>
                          <p className="text-[8.5px] text-stone-450 dark:text-stone-400 font-semibold">{isBN ? 'সহজ ইন্টারফেস' : 'Coinbase Link'}</p>
                        </div>
                      </div>
                      <ChevronRight size={13} className="text-black group-hover:translate-x-0.5 transition" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );

  if (isStatic) {
    return (
      <div className="w-full flex flex-col bg-white dark:bg-black text-stone-900 dark:text-stone-100 h-full">
        {sidebarContent}
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', damping: 22, stiffness: 200 }}
        className="fixed top-0 left-0 bottom-0 w-80 bg-white dark:bg-black border-r border-orange-100/60 dark:border-stone-850 text-stone-900 dark:text-stone-100 z-50 flex flex-col shadow-2xl"
      >
        {sidebarContent}
      </motion.div>
    </>
  );
}
