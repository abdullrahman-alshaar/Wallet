import React, { useState, useEffect } from 'react';
import { X, Check, Calendar, ArrowLeft, AlignLeft, Calculator } from 'lucide-react';
import { Transaction, TransactionType, Category, Currency } from '../types';
import { ICON_MAP, CATEGORY_COLORS } from '../constants';
import { format, set } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (t: Omit<Transaction, 'id'> | Transaction) => void;
  onDelete?: (id: string) => void;
  onAddCategory: (category: Category) => void;
  initialData?: Transaction | null;
  categories: Category[];
  defaultType: TransactionType;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen, onClose, onSave, onDelete, onAddCategory, initialData, categories, defaultType
}) => {
  // Transaction State
  const [amount, setAmount] = useState<string>('');
  const [currency, setCurrency] = useState<Currency>(Currency.SYP);
  const [categoryId, setCategoryId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [type, setType] = useState<TransactionType>(defaultType);

  // Category Creation State
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState<string>('ShoppingBag');
  const [newCatColor, setNewCatColor] = useState<string>(CATEGORY_COLORS[0]);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        // Format initial amount with commas
        const parts = initialData.amount.toString().split('.');
        const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        const decimalPart = parts.length > 1 ? '.' + parts[1] : '';
        
        setAmount(integerPart + decimalPart);
        setCurrency(initialData.currency);
        setCategoryId(initialData.categoryId);
        setDescription(initialData.description || '');
        setDate(format(initialData.date, 'yyyy-MM-dd'));
        setType(initialData.type);
      } else {
        setAmount('');
        setCurrency(Currency.SYP);
        setCategoryId(''); // Reset category
        setDescription('');
        setDate(format(new Date(), 'yyyy-MM-dd'));
        setType(defaultType);
      }
      setIsCreatingCategory(false);
    }
  }, [isOpen, initialData, defaultType]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove all non-numeric and non-decimal characters
    let value = e.target.value.replace(/[^0-9.]/g, '');
    
    // Prevent multiple decimals
    const parts = value.split('.');
    if (parts.length > 2) {
        value = parts[0] + '.' + parts.slice(1).join('');
    }

    // Format integer part with commas
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const decimalPart = parts.length > 1 ? '.' + parts[1] : '';
    
    setAmount(integerPart + decimalPart);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Clean formatted amount (remove commas) before parsing
    const cleanAmount = parseFloat(amount.replace(/,/g, ''));
    
    if (!cleanAmount || !categoryId) return;

    // Construct Date object preserving current time for accurate sorting
    const selectedDate = new Date(date);
    const now = new Date();
    
    // If selected date is today, use current time. Else use selected date at 00:00 (or random time if needed, but 00:00 is standard for past days)
    // Actually, to preserve "latest added" order even for past days, we could append current time, 
    // but usually "latest" implies created_at. 
    // For now, let's just ensure if I add it TODAY, it has NOW's time.
    let finalDate = selectedDate;
    
    if (date === format(now, 'yyyy-MM-dd')) {
        finalDate = new Date(); // Use exact current timestamp
    } else {
        // If editing or picking another date, keep the time if editing, or set to noon to avoid timezone shifts
        if (initialData && format(initialData.date, 'yyyy-MM-dd') === date) {
             finalDate = initialData.date; // Keep original time if date wasn't changed
        } else {
             // Set to current time on that specific day to ensure "added last" appears top if sorted by date desc
             finalDate = set(selectedDate, { hours: now.getHours(), minutes: now.getMinutes(), seconds: now.getSeconds() });
        }
    }

    onSave({
      ...(initialData ? { id: initialData.id } : {}),
      amount: cleanAmount,
      currency,
      categoryId,
      description,
      date: finalDate,
      type
    } as any);
    onClose();
  };

  const handleSaveCategory = () => {
    if(!newCatName) return;
    const newCategory: Category = {
        id: uuidv4(),
        name: newCatName,
        icon: newCatIcon,
        color: newCatColor,
        type: type 
    };
    onAddCategory(newCategory);
    setCategoryId(newCategory.id);
    setIsCreatingCategory(false);
    setNewCatName('');
  };

  if (!isOpen) return null;

  // -- RENDER: Category Creation Form --
  if (isCreatingCategory) {
    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
        <div className="absolute inset-0 bg-black/60 pointer-events-auto transition-opacity" onClick={() => setIsCreatingCategory(false)} />
        
        <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 pointer-events-auto relative shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-200">
           <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                 <button onClick={() => setIsCreatingCategory(false)} className="p-2 -ml-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-full transition-colors">
                     <ArrowLeft size={20} />
                 </button>
                 <h2 className="text-xl font-bold text-gray-900">New Category</h2>
              </div>
           </div>

           <div className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 focus-within:border-black transition-colors">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Name</label>
                  <input
                    autoFocus
                    value={newCatName}
                    onChange={e => setNewCatName(e.target.value)}
                    className="w-full text-lg font-bold bg-transparent outline-none text-gray-900 placeholder-gray-300"
                    placeholder="e.g. Gym"
                  />
              </div>

              <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-3 pl-1">Icon</label>
                  <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                      {Object.keys(ICON_MAP).map(iconName => {
                          const Icon = ICON_MAP[iconName];
                          const isSelected = newCatIcon === iconName;
                          return (
                              <button
                                key={iconName}
                                onClick={() => setNewCatIcon(iconName)}
                                className={`p-4 rounded-2xl transition-all shrink-0 ${isSelected ? 'bg-black text-white shadow-lg scale-105' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
                              >
                                  <Icon size={24} />
                              </button>
                          )
                      })}
                  </div>
              </div>

              <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-3 pl-1">Color</label>
                  <div className="flex flex-wrap gap-3">
                      {CATEGORY_COLORS.map(color => {
                          const isSelected = newCatColor === color;
                          return (
                              <button
                                key={color}
                                onClick={() => setNewCatColor(color)}
                                className={`w-12 h-12 rounded-full border-4 transition-all ${isSelected ? 'border-white ring-2 ring-black shadow-lg scale-110' : 'border-transparent hover:scale-105'}`}
                                style={{ backgroundColor: color }}
                              />
                          )
                      })}
                  </div>
              </div>

              <button
                onClick={handleSaveCategory}
                disabled={!newCatName}
                className="w-full bg-black text-white font-bold py-4 rounded-2xl shadow-xl shadow-gray-200 mt-4 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
              >
                  Create Category
              </button>
           </div>
        </div>
      </div>
    );
  }

  // -- RENDER: Main Transaction Form --
  const filteredCategories = categories.filter(c => c.type === type);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/60 pointer-events-auto backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 pointer-events-auto relative shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-200">
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? 'Edit Transaction' : `New ${type === TransactionType.INCOME ? 'Income' : 'Expense'}`}
          </h2>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Amount Input */}
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 focus-within:border-black transition-colors flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Amount</label>
            
            <div className="flex items-center gap-2">
               <Calculator size={20} className="text-gray-300 shrink-0" />
               <input 
                  type="text" 
                  inputMode="decimal"
                  autoFocus={!initialData}
                  placeholder="0"
                  value={amount}
                  onChange={handleAmountChange}
                  className="flex-1 w-full text-3xl font-bold bg-transparent outline-none text-gray-900 placeholder-gray-300"
                />
            </div>
            
            {/* Currency Selector - Moved below input */}
            <div className="flex justify-end">
               <div className="flex bg-white rounded-xl p-1 shadow-sm border border-gray-100">
                  <button 
                    type="button"
                    onClick={() => setCurrency(Currency.SYP)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${currency === Currency.SYP ? 'bg-black text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                  >SYP</button>
                  <button 
                    type="button"
                    onClick={() => setCurrency(Currency.USD)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${currency === Currency.USD ? 'bg-black text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                  >USD</button>
              </div>
            </div>
          </div>

          {/* Categories Grid */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2 pl-1">Category</label>
            <div className="grid grid-cols-4 gap-3 max-h-40 overflow-y-auto pr-1 no-scrollbar">
              {filteredCategories.map(cat => {
                 const Icon = ICON_MAP[cat.icon];
                 const isSelected = categoryId === cat.id;
                 return (
                   <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`flex flex-col items-center gap-2 p-2 rounded-2xl border transition-all ${isSelected ? 'border-black bg-gray-50 shadow-sm' : 'border-transparent hover:bg-gray-50'}`}
                   >
                     <div 
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm transition-transform ${isSelected ? 'scale-110' : ''}`}
                        style={{ backgroundColor: isSelected ? 'black' : cat.color }}
                     >
                       {Icon && <Icon size={18} />}
                     </div>
                     <span className={`text-[10px] font-medium truncate w-full text-center ${isSelected ? 'text-black' : 'text-gray-400'}`}>
                        {cat.name}
                     </span>
                   </button>
                 )
              })}
              {/* Add Category Button */}
              <button 
                type="button" 
                onClick={() => setIsCreatingCategory(true)}
                className="flex flex-col items-center gap-2 p-2 hover:bg-gray-50 rounded-2xl transition-colors group"
              >
                  <div className="w-10 h-10 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 group-hover:border-gray-500 group-hover:text-gray-600 transition-colors">
                      <span className="text-xl">+</span>
                  </div>
                  <span className="text-[10px] text-gray-400 group-hover:text-gray-600">New</span>
              </button>
            </div>
          </div>

          {/* Details Row */}
          <div className="flex gap-3">
             {/* Date */}
             <div className="flex-1 bg-gray-50 p-3 rounded-2xl border border-gray-100 focus-within:border-black transition-colors">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Date</label>
                <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-gray-400" />
                    <input 
                        type="date" 
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-transparent text-sm font-bold text-gray-800 outline-none"
                    />
                </div>
             </div>
             
             {/* Description */}
             <div className="flex-[1.5] bg-gray-50 p-3 rounded-2xl border border-gray-100 focus-within:border-black transition-colors">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Note</label>
                <div className="flex items-center gap-2">
                    <AlignLeft size={16} className="text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Description..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full bg-transparent text-sm font-bold text-gray-800 outline-none placeholder-gray-400"
                    />
                </div>
             </div>
          </div>
          
          {/* Actions */}
          <div className="flex gap-3 pt-4">
             {initialData && onDelete && (
                 <button 
                    type="button"
                    onClick={() => { onDelete(initialData.id); onClose(); }}
                    className="px-5 py-4 bg-red-50 text-red-500 font-bold rounded-2xl text-sm hover:bg-red-100 transition-colors"
                 >
                    Delete
                 </button>
             )}
             <button 
                type="submit"
                disabled={!amount || !categoryId}
                className="flex-1 bg-black text-white font-bold py-4 rounded-2xl shadow-xl shadow-gray-200 active:scale-95 transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-900"
             >
                <Check size={20} />
                {initialData ? 'Update' : 'Save'}
             </button>
          </div>

        </form>
      </div>
    </div>
  );
};