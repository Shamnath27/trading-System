import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const StockRow = ({ stock, isIndex = false }) => {
  const navigate = useNavigate();
  const isPositive = Number(stock.changePercent) >= 0;

  const handleClick = () => {
    navigate(`/analysis/${encodeURIComponent(stock.symbol)}`);
  };

  return (
    <tr
      onClick={handleClick}
      className="cursor-pointer border-b border-surface-800/60 hover:bg-surface-800/50 transition-colors group"
    >
      {/* Symbol & Name */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-surface-800 border border-surface-700/80 flex items-center justify-center font-bold text-xs text-primary-400 group-hover:border-accent transition-colors">
            {stock.symbol.slice(0, 3)}
          </div>
          <div>
            <div className="font-bold text-surface-100 group-hover:text-accent transition-colors text-sm">
              {stock.symbol}
            </div>
            <div className="text-[11px] text-surface-400 truncate max-w-[150px] sm:max-w-[200px]">
              {stock.name}
            </div>
          </div>
        </div>
      </td>

      {/* Sector Badge */}
      <td className="py-3 px-4 hidden md:table-cell">
        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-800/80 text-surface-300 border border-surface-700/60">
          {stock.sector || (isIndex ? 'Index' : 'Large Cap')}
        </span>
      </td>

      {/* Current Price */}
      <td className="py-3 px-4 text-right font-semibold text-white text-sm">
        {typeof stock.price === 'number'
          ? `₹${stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
          : stock.price}
      </td>

      {/* Change / Change % */}
      <td className="py-3 px-4 text-right">
        <div className={`inline-flex items-center gap-1 font-semibold text-xs ${isPositive ? 'text-accent' : 'text-danger'}`}>
          {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          <span>
            {isPositive ? '+' : ''}
            {stock.change !== undefined && typeof stock.change === 'number' ? stock.change.toFixed(2) : stock.change}{' '}
            ({isPositive ? '+' : ''}
            {Number(stock.changePercent).toFixed(2)}%)
          </span>
        </div>
      </td>

      {/* Volume */}
      <td className="py-3 px-4 text-right text-surface-300 text-xs hidden sm:table-cell">
        {stock.volume || '2.4M'}
      </td>

      {/* Market Cap */}
      <td className="py-3 px-4 text-right text-surface-300 text-xs hidden lg:table-cell">
        {stock.marketCap || '₹1.8T'}
      </td>
    </tr>
  );
};

export default StockRow;
