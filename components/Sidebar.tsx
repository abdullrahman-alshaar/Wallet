import React, { useState } from 'react';
import { X, Settings, RefreshCcw, ChevronRight } from 'lucide-react';
import { Transaction, Category } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  exchangeRate: number;
  onOpenRateSettings: () => void;
  transactions: Transaction[];
  categories: Category[];
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, onClose, exchangeRate, onOpenRateSettings, transactions, categories 
}) => {
  // Converter State
  const [amount, setAmount] = useState<number>(1);
  const [convertDir, setConvertDir] = useState<'USD_TO_SYP' | 'SYP_TO_USD'>('USD_TO_SYP');

  const convertedValue = convertDir === 'USD_TO_SYP' 
    ? amount * exchangeRate 
    : amount / exchangeRate;

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className={`
        fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        flex flex-col
      `}>
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Tools & Settings</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-8">
          
          {/* Exchange Rate Setting */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Settings size={16} /> Exchange Settings
            </label>
            <button 
                onClick={onOpenRateSettings}
                className="w-full flex items-center justify-between bg-gray-50 p-4 rounded-2xl border border-gray-200 hover:bg-gray-100 transition-colors group"
            >
              <div className="flex flex-col items-start">
                  <span className="text-xs font-bold text-gray-400 uppercase">Current Rate</span>
                  <span className="text-lg font-bold text-gray-900">1 USD = {exchangeRate.toLocaleString()} SYP</span>
              </div>
              <ChevronRight size={20} className="text-gray-400 group-hover:text-gray-600" />
            </button>
          </div>

          <hr className="border-gray-100" />

          {/* Quick Converter */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
              <RefreshCcw size={16} /> Quick Calculator
            </label>
            
            <div className="flex justify-center mb-2">
                <button 
                  onClick={() => setConvertDir(prev => prev === 'USD_TO_SYP' ? 'SYP_TO_USD' : 'USD_TO_SYP')}
                  className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium"
                >
                    {convertDir === 'USD_TO_SYP' ? 'USD → SYP' : 'SYP → USD'}
                </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
                <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-400 text-xs font-bold">
                        {convertDir === 'USD_TO_SYP' ? 'USD' : 'SYP'}
                    </span>
                    <input 
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        className="w-full pl-10 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                    />
                </div>
                <div className="flex justify-center text-gray-400">↓</div>
                <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-400 text-xs font-bold">
                        {convertDir === 'USD_TO_SYP' ? 'SYP' : 'USD'}
                    </span>
                    <div className="w-full pl-10 pr-3 py-2 bg-gray-100 border border-transparent rounded-lg text-sm font-bold text-gray-800">
                        {convertedValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </div>
                </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-400">Syrian Wallet v1.0</p>
        </div>
      </div>
    </>
  );
};