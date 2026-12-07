import React from 'react';
import { ShirtSize } from '../types';

interface SizeSelectorProps {
  selectedSize: ShirtSize;
  onSizeChange: (size: ShirtSize) => void;
  compact?: boolean;
}

const SizeSelector: React.FC<SizeSelectorProps> = ({ selectedSize, onSizeChange, compact = false }) => {
  const sizes = Object.values(ShirtSize);

  return (
    <div className="flex gap-2 flex-wrap" role="group" aria-label="Seleccionar talla">
      {sizes.map((size) => {
        const isSelected = selectedSize === size;
        return (
          <button
            key={size}
            type="button"
            onClick={() => onSizeChange(size)}
            aria-pressed={isSelected}
            className={`
              ${compact ? 'min-w-[42px] h-10 px-2.5 text-xs' : 'min-w-[48px] h-12 px-3 text-sm'}
              font-extrabold rounded-xl border transition-all duration-200 active:scale-95
              ${
                isSelected
                  ? 'border-[#E10600] bg-[#E10600] text-white shadow-[0_4px_12px_rgba(225,6,0,0.22)]'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 hover:bg-white hover:text-slate-900'
              }
            `}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
};

export default SizeSelector;
