import React, { useState, useEffect, useMemo } from 'react';
import { Menu, Plus, Minus, ArrowRightLeft } from 'lucide-react';
import { isSameMonth, format } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

import { Transaction, Category, TransactionType, Currency } from './types';
import { DEFAULT_EXCHANGE_RATE, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './constants';
import { MonthSelector } from './components/MonthSelector';
import { ExpenseChart } from './components/ExpenseChart';
import { TransactionList } from './components/TransactionList';
import { Sidebar } from './components/Sidebar';
import { TransactionModal } from './components/TransactionModal';
import { ExchangeModal } from './components/ExchangeModal';
import { RateSettingsModal } from './components/RateSettingsModal';

const App: React.FC = () => {
  // State initialization
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [chartCurrency, setChartCurrency] = useState<Currency>(Currency.SYP);
  
  // Persistent State
  const [exchangeRate, setExchangeRate] = useState<number>(() => {
    const saved = localStorage.getItem('exchangeRate');
    return saved ? parseFloat(saved) : DEFAULT_EXCHANGE_RATE;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions');
    if (saved) {
      return JSON.parse(saved).map((t: any) => ({ ...t, date: new Date(t.date) }));
    }
    return [];
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('categories');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
      }
    }
    return [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('exchangeRate', exchangeRate.toString());
  }, [exchangeRate]);

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  // Derived State
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => isSameMonth(t.date, currentDate));
  }, [transactions, currentDate]);

  // Calculate Global Balance (All time)
  // Balances are independent!
  const { totalBalanceUSD, totalBalanceSYP } = useMemo(() => {
    let usd = 0;
    let syp = 0;

    transactions.forEach(t => {
      if (t.currency === Currency.USD) {
        if (t.type === TransactionType.INCOME) {
            usd += t.amount;
        } else {
            usd -= t.amount;
        }
      } else {
        // SYP
        if (t.type === TransactionType.INCOME) {
            syp += t.amount;
        } else {
            syp -= t.amount;
        }
      }
    });

    return {
      totalBalanceUSD: usd,
      totalBalanceSYP: syp
    };
  }, [transactions]); 

  // Calculate Period Expenses for the new Total Box
  const { periodExpenseUSD, periodExpenseSYP } = useMemo(() => {
    let usd = 0;
    let syp = 0;
    filteredTransactions
        .filter(t => t.type === TransactionType.EXPENSE && t.categoryId !== 'exchange-exp')
        .forEach(t => {
            if(t.currency === Currency.USD) usd += t.amount;
            else syp += t.amount;
        });
    return { periodExpenseUSD: usd, periodExpenseSYP: syp };
  }, [filteredTransactions]);

  // Handlers
  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: uuidv4(),
    };
    setTransactions(prev => [...prev, transaction]);
  };

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTx.id ? updatedTx : t));
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleAddCategory = (category: Category) => {
    setCategories(prev => [...prev, category]);
  };

  const handleOpenAdd = (type: TransactionType) => {
    setEditingTransaction(null);
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tx: Transaction) => {
    setEditingTransaction(tx);
    setModalType(tx.type);
    setIsModalOpen(true);
  };

  const handleExchange = (fromCurr: Currency, fromAmt: number, toCurr: Currency, toAmt: number) => {
      // Create expense in From Currency
      const expense: Transaction = {
          id: uuidv4(),
          amount: fromAmt,
          currency: fromCurr,
          categoryId: 'exchange-exp', // Defined in constants
          date: new Date(),
          description: `Exchange to ${toCurr}`,
          type: TransactionType.EXPENSE
      };

      // Create income in To Currency
      const income: Transaction = {
          id: uuidv4(),
          amount: toAmt,
          currency: toCurr,
          categoryId: 'exchange-inc', // Defined in constants
          date: new Date(),
          description: `Exchange from ${fromCurr}`,
          type: TransactionType.INCOME
      };

      setTransactions(prev => [...prev, expense, income]);
      setIsExchangeModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-gray-100">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-md mx-auto flex items-center justify-between px-4 h-14">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Menu size={24} className="text-gray-700" />
          </button>
          <h1 className="text-lg font-bold tracking-tight text-gray-900">Wallet</h1>
          <div className="w-10" /> {/* Spacer for balance */}
        </div>
        
        {/* Month Selector */}
        <div className="max-w-md mx-auto">
          <MonthSelector currentDate={currentDate} onChange={setCurrentDate} />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto pb-32">
        
        {/* Date Display */}
        <div className="text-center pt-4 pb-2">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                {format(new Date(), 'EEEE, d MMMM')}
            </p>
        </div>

        {/* Chart Section */}
        <div className="py-2 px-2">
            <ExpenseChart 
              transactions={filteredTransactions} 
              categories={categories}
              exchangeRate={exchangeRate}
              totalBalanceUSD={totalBalanceUSD}
              totalBalanceSYP={totalBalanceSYP}
              chartCurrency={chartCurrency}
            />
        </div>

        {/* Action Buttons Area (Not Sticky anymore) */}
        <div className="px-4 mb-6">
            
            {/* Total Expenditure Box (Interactive Toggle) */}
            <div className="flex justify-center mb-4">
                 <div className="flex items-center gap-1 p-1 bg-white border border-gray-200 rounded-full shadow-sm">
                    <button 
                        onClick={() => setChartCurrency(Currency.USD)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${chartCurrency === Currency.USD ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                       ${periodExpenseUSD.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </button>
                    
                    <div className="w-px h-3 bg-gray-200"></div>
                    
                    <button 
                        onClick={() => setChartCurrency(Currency.SYP)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${chartCurrency === Currency.SYP ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                       {periodExpenseSYP.toLocaleString(undefined, { notation: "compact", compactDisplay: "short" })} SYP
                    </button>
                </div>
            </div>

            <div className="flex justify-center gap-6 mb-3">
                <button 
                  onClick={() => handleOpenAdd(TransactionType.EXPENSE)}
                  className="flex items-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl shadow-lg shadow-red-200 transition-all transform hover:-translate-y-1 active:scale-95"
                >
                  <Minus size={20} strokeWidth={3} />
                  <span className="font-bold">Expense</span>
                </button>
                
                <button 
                  onClick={() => handleOpenAdd(TransactionType.INCOME)}
                  className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-2xl shadow-lg shadow-green-200 transition-all transform hover:-translate-y-1 active:scale-95"
                >
                  <Plus size={20} strokeWidth={3} />
                  <span className="font-bold">Income</span>
                </button>
            </div>
            
            {/* Exchange Button */}
            <div className="flex justify-center">
                <button
                   onClick={() => setIsExchangeModalOpen(true)} 
                   className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-full shadow-sm hover:bg-gray-50 transition-colors text-xs font-bold uppercase tracking-wide"
                >
                    <ArrowRightLeft size={14} className="text-blue-500" />
                    Exchange
                </button>
            </div>
        </div>

        {/* Transactions Table */}
        <TransactionList 
          transactions={filteredTransactions} 
          categories={categories} 
          onEdit={handleOpenEdit}
        />

      </main>

      {/* Components */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        exchangeRate={exchangeRate}
        onOpenRateSettings={() => {
            setIsSidebarOpen(false); // Close sidebar when opening rate settings
            setIsRateModalOpen(true);
        }}
        transactions={filteredTransactions}
        categories={categories}
      />

      <ExchangeModal 
        isOpen={isExchangeModalOpen}
        onClose={() => setIsExchangeModalOpen(false)}
        exchangeRate={exchangeRate}
        onConfirm={handleExchange}
      />

      <RateSettingsModal 
        isOpen={isRateModalOpen}
        onClose={() => setIsRateModalOpen(false)}
        currentRate={exchangeRate}
        onSave={setExchangeRate}
      />

      <TransactionModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={(tx) => {
            if ('id' in tx) handleUpdateTransaction(tx as Transaction);
            else handleAddTransaction(tx);
        }}
        onDelete={handleDeleteTransaction}
        onAddCategory={handleAddCategory}
        initialData={editingTransaction}
        categories={categories}
        defaultType={modalType}
      />

    </div>
  );
};

export default App;