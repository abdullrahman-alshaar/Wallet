import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';

interface RateSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRate: number;
  onSave: (rate: number) => void;
}

export const RateSettingsModal: React.FC<RateSettingsModalProps> = ({ isOpen, onClose, currentRate, onSave }) => {
  const [rate, setRate] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setRate(currentRate.toString());
    }
  }, [isOpen, currentRate]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(rate);
    if (!isNaN(num) && num > 0) {
      onSave(num);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-white w-full max-w-sm rounded-3xl p-6 relative z-10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Exchange Settings</h2>
          <button onClick={onClose} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSave}>
           <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 focus-within:border-black transition-colors mb-6">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">1 USD Equals</label>
              <div className="flex items-center gap-2">
                 <input 
                    type="number" 
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    autoFocus
                    className="flex-1 text-3xl font-bold bg-transparent outline-none text-gray-900"
                 />
                 <span className="text-sm font-bold text-gray-400">SYP</span>
              </div>
           </div>

           <button 
              type="submit"
              disabled={!rate}
              className="w-full bg-black text-white font-bold py-4 rounded-2xl shadow-lg active:scale-95 transition-all flex justify-center items-center gap-2"
           >
              <Check size={20} />
              Update Rate
           </button>
        </form>
      </div>
    </div>
  );
};