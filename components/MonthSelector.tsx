import React, { useRef, useEffect } from 'react';
import { format, addMonths, subMonths, isSameMonth } from 'date-fns';

interface MonthSelectorProps {
  currentDate: Date;
  onChange: (date: Date) => void;
}

export const MonthSelector: React.FC<MonthSelectorProps> = ({ currentDate, onChange }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Generate a range of months (e.g., 12 months back, 12 months forward)
  const months = React.useMemo(() => {
    const m = [];
    for (let i = -12; i <= 12; i++) {
      m.push(addMonths(new Date(), i));
    }
    return m;
  }, []);

  useEffect(() => {
    // Scroll to center the current month on mount or change
    if (scrollRef.current) {
        // Simple center logic could be improved with exact pixel math
        // For now, we rely on user scroll or initial focus
        const activeEl = scrollRef.current.querySelector('[data-active="true"]');
        if(activeEl) {
            activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }
  }, [currentDate]);

  return (
    <div className="w-full bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 py-3">
      <div 
        ref={scrollRef}
        className="flex overflow-x-auto gap-4 px-4 no-scrollbar snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {months.map((date) => {
          const isActive = isSameMonth(date, currentDate);
          return (
            <button
              key={date.toISOString()}
              data-active={isActive}
              onClick={() => onChange(date)}
              className={`
                snap-center shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-md transform scale-105' 
                  : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
                }
              `}
            >
              {format(date, 'MMM yyyy')}
            </button>
          );
        })}
      </div>
    </div>
  );
};
