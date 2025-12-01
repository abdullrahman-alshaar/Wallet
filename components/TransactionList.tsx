import React from 'react';
import { format } from 'date-fns';
import { Transaction, TransactionType, Category, Currency } from '../types';
import { Edit2, DollarSign } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onEdit: (transaction: Transaction) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, categories, onEdit }) => {
  
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-gray-400">
        <p>No transactions recorded yet.</p>
      </div>
    );
  }

  // Sort by date desc
  const sorted = [...transactions].sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <div className="w-full pb-24"> 
      <div className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider sticky top-0">
        Recent Activity
      </div>
      <div className="divide-y divide-gray-100">
        {sorted.map((t) => {
          const category = categories.find(c => c.id === t.categoryId);
          const isExpense = t.type === TransactionType.EXPENSE;
          
          return (
            <div 
              key={t.id} 
              onClick={() => onEdit(t)}
              className="group flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors cursor-pointer"
            >
              {/* Left Side: Timestamp and Info */}
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center justify-center w-12 h-12 bg-gray-50 rounded-xl border border-gray-100 text-gray-500">
                  <span className="text-xs font-bold uppercase">{format(t.date, 'MMM')}</span>
                  <span className="text-lg font-bold leading-none">{format(t.date, 'dd')}</span>
                </div>
                
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gray-800">
                    {category?.name || 'Uncategorized'}
                  </span>
                  <span className="text-xs text-gray-400">
                    {t.description || format(t.date, 'EEEE, hh:mm a')}
                  </span>
                </div>
              </div>

              {/* Right Side: Amount */}
              <div className="flex flex-col items-end">
                <div className={`flex items-center text-sm font-bold ${isExpense ? 'text-red-500' : 'text-green-500'}`}>
                   <span>{isExpense ? '-' : '+'}</span>
                   <span className="ml-1">
                     {t.currency === Currency.USD ? '$' : 'SYP'}
                     {t.amount.toLocaleString()}
                   </span>
                </div>
                {/* Visual edit hint on hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-4">
                    <Edit2 size={14} className="text-gray-400" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
