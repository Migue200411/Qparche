import React from 'react';
import { ShirtColor } from '../types';

interface ColorSelectorProps {
  selectedColor: ShirtColor;
  onColorChange: (color: ShirtColor) => void;
  compact?: boolean;
}

const colorMap: Record<ShirtColor, string> = {
  [ShirtColor.BLANCO]: '#FFFFFF',
  [ShirtColor.NEGRO]: '#0F172A',
  [ShirtColor.AMARILLO]: '#FACC15',
  [ShirtColor.ROJO]: '#E10600',
  [ShirtColor.AZUL]: '#2563EB',
  [ShirtColor.VERDE]: '#10B981',
  [ShirtColor.NARANJA]: '#F97316',
};

const ColorSelector: React.FC<ColorSelectorProps> = ({ selectedColor, onColorChange, compact = false }) => {
  const colors = Object.values(ShirtColor);

  return (
    <div className="flex gap-2.5 flex-wrap items-center" role="group" aria-label="Seleccionar color">
      {colors.map((color) => {
        const bgColor = colorMap[color];
        const isSelected = selectedColor === color;

        return (
          <button
            key={color}
            type="button"
            onClick={() => onColorChange(color)}
            title={color}
            aria-label={`Color ${color}`}
            aria-pressed={isSelected}
            className={`
              ${compact ? 'w-8 h-8' : 'w-11 h-11'}
              rounded-full transition-all duration-200 relative flex-shrink-0 cursor-pointer
              ${
                isSelected
                  ? 'ring-2 ring-[#E10600] ring-offset-2 ring-offset-white shadow-sm scale-105'
                  : 'ring-1 ring-slate-300 hover:ring-slate-500'
              }
            `}
            style={{ backgroundColor: bgColor }}
          >
            {color === ShirtColor.BLANCO && (
              <div className="absolute inset-0 rounded-full border border-slate-300 pointer-events-none" />
            )}

            {isSelected && (
              <div className="absolute inset-0 flex items-center justify-center">
                <svg
                  className={`w-4 h-4 ${color === ShirtColor.BLANCO || color === ShirtColor.AMARILLO ? 'text-slate-900' : 'text-white'}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default ColorSelector;
