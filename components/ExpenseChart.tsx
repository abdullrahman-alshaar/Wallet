import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Transaction, Category, Currency, TransactionType } from '../types';

interface ExpenseChartProps {
  transactions: Transaction[];
  categories: Category[];
  exchangeRate: number;
  totalBalanceUSD: number;
  totalBalanceSYP: number;
  chartCurrency: Currency;
}

const RADIAN = Math.PI / 180;

const renderCustomizedLabel = (props: any) => {
  const { cx, cy, midAngle, innerRadius, outerRadius, percent, index, name, payload, chartCurrency } = props;
  
  // Custom line logic for labels outside
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 5) * cos;
  const sy = cy + (outerRadius + 5) * sin;
  const mx = cx + (outerRadius + 20) * cos;
  const my = cy + (outerRadius + 20) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 15;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  if (percent < 0.03) return null; // Hide very small slices labels

  return (
    <g>
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={props.fill} fill="none" />
      <circle cx={ex} cy={ey} r={2} fill={props.fill} stroke="none" />
      
      {/* Percentage */}
      <text x={ex + (cos >= 0 ? 1 : -1) * 8} y={ey} textAnchor={textAnchor} fill="#333" fontSize={11} fontWeight="bold" dy={-2}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
      
      {/* Category Name */}
      <text x={ex + (cos >= 0 ? 1 : -1) * 8} y={ey} dy={10} textAnchor={textAnchor} fill="#999" fontSize={9}>
        {name}
      </text>
      
      {/* Value */}
      <text x={ex + (cos >= 0 ? 1 : -1) * 8} y={ey} dy={22} textAnchor={textAnchor} fill="#666" fontSize={9} fontWeight="medium">
        {chartCurrency === Currency.USD 
            ? `$${payload.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}` 
            : `${payload.value.toLocaleString(undefined, { notation: "compact", compactDisplay: "short" })} SYP`
        }
      </text>
    </g>
  );
};

export const ExpenseChart: React.FC<ExpenseChartProps> = ({ 
  transactions, 
  categories, 
  exchangeRate,
  totalBalanceUSD,
  totalBalanceSYP,
  chartCurrency
}) => {
  
  // 1. Calculate Per-Category Data based on Selected Currency
  const categoryStats = new Map<string, number>();
  
  transactions
    .filter(t => 
        t.type === TransactionType.EXPENSE && 
        t.categoryId !== 'exchange-exp' &&
        t.currency === chartCurrency // Filter by selected currency
    )
    .forEach(t => {
      const current = categoryStats.get(t.categoryId) || 0;
      categoryStats.set(t.categoryId, current + t.amount);
    });

  const data = Array.from(categoryStats.entries()).map(([catId, amount]) => {
    const category = categories.find(c => c.id === catId);
    return {
      name: category?.name || 'Other',
      value: amount, // Actual amount in the selected currency
      color: category?.color || '#ccc',
    };
  }).filter(d => d.value > 0);

  // Default grey ring if no data
  const isEmpty = data.length === 0;
  const displayData = isEmpty ? [{ name: 'Empty', value: 1, color: '#f3f4f6' }] : data;

  return (
    <div className="h-80 w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={displayData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={isEmpty ? undefined : (props) => renderCustomizedLabel({...props, chartCurrency})}
            outerRadius={85}
            innerRadius={65}
            fill="#8884d8"
            dataKey="value"
            paddingAngle={isEmpty ? 0 : 3}
            stroke="none"
          >
            {displayData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      
      {/* Center Text (Global Wallet Balance) */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">Wallet</span>
        
        <div className="flex flex-col items-center">
            <span className="text-2xl font-black text-gray-800 tracking-tight leading-none">
                ${totalBalanceUSD.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </span>
            
            <div className="w-8 h-px bg-gray-200 my-1"></div>
            
            <span className="text-sm font-bold text-gray-500">
                {totalBalanceSYP.toLocaleString(undefined, { notation: "compact", compactDisplay: "short" })} <span className="text-[10px]">SYP</span>
            </span>
        </div>
      </div>
    </div>
  );
};