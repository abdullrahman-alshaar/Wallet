import React, { useState, useEffect } from 'react';
import { X, ArrowRightLeft, ArrowDownCircle } from 'lucide-react';
import { Currency } from '../types';

interface ExchangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  exchangeRate: number;
  onConfirm: (fromCurrency: Currency, fromAmount: number, toCurrency: Currency, toAmount: number) => void;
}

export const ExchangeModal: React.FC<ExchangeModalProps> = ({ isOpen, onClose, exchangeRate, onConfirm }) => {
  const [usd, setUsd] = useState<string>('1');
  const [syp, setSyp] = useState<string>(exchangeRate.toString());
  const [direction, setDirection] = useState<'USD_TO_SYP' | 'SYP_TO_USD'>('USD_TO_SYP');

  useEffect(() => {
    if (isOpen) {
        // Reset to default
        setUsd('1');
        setSyp(exchangeRate.toString());
        setDirection('USD_TO_SYP');
    }
  }, [isOpen, exchangeRate]);

  // Recalculate when direction changes or rate changes
  useEffect(() => {
     if (direction === 'USD_TO_SYP') {
        const usdVal = parseFloat(usd) || 0;
        setSyp((usdVal * exchangeRate).toFixed(0));
     } else {
        const sypVal = parseFloat(syp) || 0;
        setUsd((sypVal / exchangeRate).toFixed(2));
     }
  }, [direction]); // Dependency on direction only to avoid loops, inputs handle their own specific changes

  const handleUsdChange = (val: string) => {
    setUsd(val);
    if (direction === 'USD_TO_SYP') {
        const num = parseFloat(val);
        if (!isNaN(num)) {
            setSyp((num * exchangeRate).toFixed(0));
        } else {
            setSyp('');
        }
    } else {
       // If typing in USD while direction is SYP->USD, we reverse calc the SYP needed
       const num = parseFloat(val);
       if (!isNaN(num)) {
           setSyp((num * exchangeRate).toFixed(0));
       }
    }
  };

  const handleSypChange = (val: string) => {
    setSyp(val);
    if (direction === 'SYP_TO_USD') {
        const num = parseFloat(val);
        if (!isNaN(num)) {
            setUsd((num / exchangeRate).toFixed(2));
        } else {
            setUsd('');
        }
    } else {
        // If typing in SYP while direction is USD->SYP, reverse calc USD
        const num = parseFloat(val);
        if (!isNaN(num)) {
            setUsd((num / exchangeRate).toFixed(2));
        }
    }
  };

  const toggleDirection = () => {
      setDirection(prev => prev === 'USD_TO_SYP' ? 'SYP_TO_USD' : 'USD_TO_SYP');
  };

  const handleExecute = () => {
      const fromAmount = direction === 'USD_TO_SYP' ? parseFloat(usd) : parseFloat(syp);
      const toAmount = direction === 'USD_TO_SYP' ? parseFloat(syp) : parseFloat(usd);
      const fromCurrency = direction === 'USD_TO_SYP' ? Currency.USD : Currency.SYP;
      const toCurrency = direction === 'USD_TO_SYP' ? Currency.SYP : Currency.USD;

      if (fromAmount > 0 && toAmount > 0) {
          onConfirm(fromCurrency, fromAmount, toCurrency, toAmount);
      }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-white w-full max-w-sm rounded-3xl p-6 relative z-10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-gray-900">Exchange Currency</h2>
          <button onClick={onClose} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Source Input */}
          <div className={`p-4 rounded-2xl border-2 border-transparent bg-gray-50 transition-colors`}>
            <label className="flex justify-between text-xs font-bold text-gray-400 mb-1">
                <span>FROM ({direction === 'USD_TO_SYP' ? 'USD' : 'SYP'})</span>
                <span className="text-red-400">- Expense</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-gray-400">{direction === 'USD_TO_SYP' ? '$' : '£'}</span>
              <input 
                type="number" 
                value={direction === 'USD_TO_SYP' ? usd : syp}
                onChange={(e) => direction === 'USD_TO_SYP' ? handleUsdChange(e.target.value) : handleSypChange(e.target.value)}
                className="w-full text-2xl font-bold bg-transparent outline-none text-gray-900"
                placeholder="0"
              />
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center -my-2 relative z-10">
            <button 
                onClick={toggleDirection}
                className="bg-black text-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform active:scale-95"
            >
               <ArrowRightLeft size={20} />
            </button>
          </div>

          {/* Destination Input */}
          <div className={`p-4 rounded-2xl border-2 border-black bg-white transition-colors`}>
            <label className="flex justify-between text-xs font-bold text-gray-400 mb-1">
                <span>TO ({direction === 'USD_TO_SYP' ? 'SYP' : 'USD'})</span>
                <span className="text-green-500">+ Income</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-gray-400">{direction === 'USD_TO_SYP' ? '£' : '$'}</span>
              <input 
                type="number" 
                value={direction === 'USD_TO_SYP' ? syp : usd}
                onChange={(e) => direction === 'USD_TO_SYP' ? handleSypChange(e.target.value) : handleUsdChange(e.target.value)}
                className="w-full text-2xl font-bold bg-transparent outline-none text-gray-900"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        <div className="mt-6">
            <button 
                onClick={handleExecute}
                className="w-full bg-black text-white font-bold py-4 rounded-2xl shadow-lg shadow-gray-200 active:scale-95 transition-all flex justify-center items-center gap-2 hover:bg-gray-900"
            >
                <ArrowDownCircle size={20} />
                Confirm Exchange
            </button>
            <p className="text-center text-xs text-gray-400 font-medium mt-3">Rate: 1 USD = {exchangeRate.toLocaleString()} SYP</p>
        </div>
      </div>
    </div>
  );
};