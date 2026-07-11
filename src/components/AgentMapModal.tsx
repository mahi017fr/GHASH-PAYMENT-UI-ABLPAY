/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  MapPin,
  Map,
  Compass,
  Navigation,
  DollarSign,
  Award,
  Store,
  ChevronRight
} from 'lucide-react';

interface AgentMapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LocationPin {
  id: string;
  name: string;
  type: 'agent' | 'merchant';
  address: string;
  distance: string;
  status: 'Open' | 'Busy' | 'Closed';
  fee: string;
  x: number; // grid position x percentage
  y: number; // grid position y percentage
}

export default function AgentMapModal({ isOpen, onClose }: AgentMapModalProps) {
  if (!isOpen) return null;

  const [selectedArea, setSelectedArea] = useState<'gulshan' | 'dhanmondi' | 'banani' | 'motijheel'>('gulshan');
  const [selectedPin, setSelectedPin] = useState<LocationPin | null>(null);

  // Map database
  const REGION_PINS: Record<string, LocationPin[]> = {
    gulshan: [
      { id: 'g-1', name: 'Al-Madina Telecom Agent', type: 'agent', address: 'Gulshan-2 Circle, opposite DCC Market', distance: '120m away', status: 'Open', fee: '1.49% Cashout', x: 25, y: 35 },
      { id: 'g-2', name: 'Aarong flagship outlet', type: 'merchant', address: 'Gulshan Avenue, Road 11', distance: '450m away', status: 'Open', fee: 'Zero pay charges', x: 70, y: 20 },
      { id: 'g-3', name: 'Sajib Brother Store', type: 'agent', address: 'Niketon Gate 1, Block A', distance: '800m away', status: 'Busy', fee: '1.85% Limitless', x: 45, y: 80 },
    ],
    dhanmondi: [
      { id: 'd-1', name: 'Nabila Communication', type: 'agent', address: 'Mirpur Road, Near City College', distance: '80m away', status: 'Open', fee: '1.49% Cashout', x: 30, y: 45 },
      { id: 'd-2', name: 'Pathao head pickup corner', type: 'merchant', address: 'Dhanmondi 27, Sankar bustand', distance: '300m away', status: 'Open', fee: 'Discount vouchers active', x: 80, y: 30 },
      { id: 'd-3', name: 'Kader Grocery Agent', type: 'agent', address: 'Dhanmondi Road 8A, Lake View', distance: '650m away', status: 'Closed', fee: '1.85% Standard', x: 40, y: 70 },
    ],
    banani: [
      { id: 'b-1', name: 'Banani Bazaar Agent Point', type: 'agent', address: 'Banani Super Market Market Corridor', distance: '150m away', status: 'Open', fee: '1.49% Flat rate', x: 50, y: 40 },
      { id: 'b-2', name: 'Unimart Banani Store', type: 'merchant', address: 'Banani Road 11, Block H', distance: '220m away', status: 'Open', fee: 'Campaign store', x: 20, y: 75 },
    ],
    motijheel: [
      { id: 'm-1', name: 'National Bank Cor Agent', type: 'agent', address: 'Motijheel Commercial Area near Shapla Chattar', distance: '90m away', status: 'Open', fee: '1.49% Cashout', x: 40, y: 25 },
      { id: 'm-2', name: 'Bengal Books Store', type: 'merchant', address: 'Dilkusha Commercial Row', distance: '500m away', status: 'Busy', fee: 'Zero fee', x: 85, y: 65 },
    ],
  };

  const handleAreaChange = (area: 'gulshan' | 'dhanmondi' | 'banani' | 'motijheel') => {
    setSelectedArea(area);
    setSelectedPin(null);
  };

  const currentPins = REGION_PINS[selectedArea];

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ y: 50, scale: 0.95, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 50, scale: 0.95, opacity: 0 }}
        className="bg-stone-950 border border-orange-900/30 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[80vh] md:h-[60vh]"
      >
        {/* Left Side: Map Grid Layout */}
        <div className="flex-1 bg-stone-900 relative min-h-[250px] md:min-h-0 overflow-hidden select-none flex flex-col">
          {/* Header */}
          <div className="p-4 bg-stone-950 border-b border-orange-950/40 flex justify-between items-center text-stone-100 flex-shrink-0">
            <h4 className="font-bold text-sm flex items-center gap-1.5 text-orange-400">
              <Map size={15} />
              Interactive Agent Radar
            </h4>
            
            {/* Area selectors dropdown list */}
            <div className="flex gap-1 text-[10px] font-bold">
              {(['gulshan', 'dhanmondi', 'banani', 'motijheel'] as const).map(ar => (
                <button
                  key={ar}
                  onClick={() => handleAreaChange(ar)}
                  className={`px-2.5 py-1 rounded capitalize transition ${selectedArea === ar ? 'bg-orange-500 text-stone-950' : 'bg-stone-950 text-stone-400 hover:text-orange-400 border border-orange-950/35'}`}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>

          {/* Simulated Map Grid representation */}
          <div className="flex-1 relative bg-stone-900 p-4 overflow-hidden border-b md:border-b-0 md:border-r border-orange-950/20">
            {/* Styled roads grid lines */}
            <div className="absolute inset-x-0 h-4 bg-stone-850 top-1/3 transform -skew-y-3 shadow-inner" />
            <div className="absolute inset-y-0 w-4 bg-stone-850 left-1/4 transform skew-x-3 shadow-inner" />
            <div className="absolute inset-x-0 h-4 bg-stone-850 top-2/3 transform skew-y-3" />
            <div className="absolute inset-y-0 w-4 bg-stone-850 left-2/3 transform -skew-x-3" />
            
            {/* Abstract buildings blocks */}
            <div className="absolute top-4 left-6 h-12 w-16 rounded bg-stone-800 border border-stone-700/20 flex items-center justify-center text-[8px] text-stone-500">Block B</div>
            <div className="absolute top-4 right-10 h-16 w-20 rounded bg-stone-800 border border-stone-700/20 flex items-center justify-center text-[8px] text-stone-500 font-bold">DCC Market</div>
            <div className="absolute bottom-6 left-12 h-14 w-14 rounded bg-stone-800 border border-stone-700/20" />
            <div className="absolute bottom-10 right-2 w-28 h-10 rounded bg-stone-800 border border-stone-700/20 flex items-center justify-center text-[8px] text-stone-500">Lake Corridor</div>

            {/* Glowing Map pins */}
            {currentPins.map(pin => (
              <button
                key={pin.id}
                id={`map-pin-${pin.id}`}
                onClick={() => setSelectedPin(pin)}
                className="absolute transition transform -translate-x-1/2 -translate-y-1/2 hover:scale-125 focus:outline-none z-20 group"
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              >
                {/* Ping wave */}
                <span className={`absolute inline-flex h-6 w-6 rounded-full opacity-60 animate-ping ${pin.type === 'agent' ? 'bg-orange-500/30' : 'bg-red-500/30'}`} />
                <div className={`h-7 w-7 rounded-full flex items-center justify-center border shadow-lg ${selectedPin?.id === pin.id ? 'bg-white text-stone-950 border-orange-400 scale-110' : pin.type === 'agent' ? 'bg-orange-500 text-stone-950 border-orange-400' : 'bg-red-500 text-stone-100 border-red-300'}`}>
                  {pin.type === 'agent' ? <MapPin size={14} /> : <Store size={14} />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Map location sidebar drawer info card */}
        <div className="w-full md:w-64 bg-stone-950 flex flex-col p-5 space-y-4">
          <div className="flex justify-between items-start flex-shrink-0">
            <div>
              <h4 className="font-extrabold text-stone-100 text-sm">Location Info</h4>
              <p className="text-[10px] text-stone-400">Dhaka Area Division</p>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-orange-900/25 text-stone-400"
            >
              <X size={15} />
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {selectedPin ? (
                <motion.div
                  key={selectedPin.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4 text-xs font-semibold"
                >
                  <div className={`p-2.5 rounded-lg border flex flex-col gap-1 ${selectedPin.type === 'agent' ? 'bg-orange-500/10 border-orange-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                    <span className="text-[9px] uppercase font-bold tracking-wider opacity-60">Selected Point</span>
                    <span className="font-extrabold text-sm text-stone-100 leading-tight block">{selectedPin.name}</span>
                    <span className="text-[9px] font-bold text-stone-400 italic block">{selectedPin.distance}</span>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className="text-[9px] text-stone-500 uppercase font-bold tracking-widest block">Address Details</span>
                      <p className="text-stone-300 leading-snug">{selectedPin.address}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                      <div>
                        <span className="text-stone-550 block">Queue Status</span>
                        <span className={`font-bold ${selectedPin.status === 'Open' ? 'text-orange-450' : selectedPin.status === 'Busy' ? 'text-amber-400' : 'text-red-500'}`}>{selectedPin.status}</span>
                      </div>
                      <div>
                        <span className="text-stone-550 block">Offer Tag</span>
                        <span className="text-orange-400 font-bold">{selectedPin.fee}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Navigation simulator */}
                  <button
                    id="navigate-to-pin-btn"
                    onClick={() => alert(`Starting simulated voice navigation turn-by-turn to ${selectedPin.name} in road coordinate ${selectedPin.address}!`)}
                    className="w-full py-2 bg-orange-500 hover:bg-orange-400 text-stone-950 rounded-xl font-bold font-semibold transition text-[11px] flex items-center justify-center gap-1.5"
                  >
                    <Navigation size={12} />
                    Start Navigation
                  </button>
                </motion.div>
              ) : (
                <div className="text-center space-y-2">
                  <Compass size={32} className="mx-auto text-stone-700 animate-spin" style={{ animationDuration: '6s' }} />
                  <p className="text-[11px] text-stone-400 font-bold">Pick any PIN pin on the grid map to lookup business details and cash out rates.</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          <div className="border-t border-orange-950/40 pt-3 text-[10px] text-stone-500 text-center flex-shrink-0">
            Powered by GHASH Radar Sandbox
          </div>
        </div>
      </motion.div>
    </div>
  );
}
