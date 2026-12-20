import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Filter, Sparkles } from 'lucide-react';
import { Product, Category } from '../types';
import { teamColors, f1Products } from '../f1Data';
import ProductCard from '../components/ProductCard';

interface CatalogProps {
  category: Category;
  subset?: 'f1' | 'all';
  onOpenAssistant?: () => void;
}

const mockProducts: Product[] = [...f1Products];

const Catalog: React.FC<CatalogProps> = ({ category, subset, onOpenAssistant }) => {
  const isF1 = subset === 'f1';
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  const displayProducts = mockProducts.filter((p) => {
    if (p.category !== category) return false;
    if (isF1) {
      if (!p.id.startsWith('f')) return false;
      if (selectedTeam) {
        if (selectedTeam === 'f6') return p.id === 'f6' || p.id === 'f13';
        if (selectedTeam === 'f4') return p.id === 'f4' || p.id === 'f14';
        if (selectedTeam === 'f7') return p.id === 'f7' || p.id === 'f16';
        if (selectedTeam === 'f11') return p.id === 'f11' || p.id === 'f15';
        return p.id === selectedTeam;
      }
      return true;
    }
    return !p.id.startsWith('f');
  });

  const activeTeam = selectedTeam ? teamColors[selectedTeam] : null;
  const accentColor = activeTeam?.primary || '#E10600';

  return (
    <div className="min-h-screen bg-white text-slate-900 relative overflow-hidden">
      {/* Header Banner */}
      {isF1 ? (
        <section
          className="relative z-10 bg-circuit-grid border-b border-slate-200 py-10 sm:py-16 px-4 transition-all duration-500 overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${accentColor}16 0%, #ffffff 48%, ${accentColor}12 100%)`,
          }}
        >
          {/* Dynamic team color wash */}
          <div
            className="absolute inset-x-0 top-0 h-1.5 transition-colors duration-500"
            style={{ backgroundColor: accentColor }}
          />
          <div
            className="absolute -top-12 left-1/2 -translate-x-1/2 w-[680px] h-[320px] rounded-full blur-[120px] pointer-events-none opacity-25 transition-colors duration-500"
            style={{ backgroundColor: accentColor }}
          />
          <svg
            className="pointer-events-none absolute right-0 top-0 h-full w-[420px] opacity-25 hidden md:block"
            viewBox="0 0 420 400"
            fill="none"
            aria-hidden="true"
          >
            <path d="M400 -10 C280 90, 320 220, 140 360" stroke={accentColor} strokeWidth="2" strokeDasharray="8 8" />
            <path d="M440 40 C320 140, 360 270, 180 410" stroke={accentColor} strokeWidth="3" strokeOpacity="0.45" />
          </svg>

          <div className="max-w-7xl mx-auto text-center relative z-10">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-2">
              Colección Automovilismo 2026
            </p>
            <h1 className="text-5xl sm:text-7xl font-display font-extrabold mb-3 text-slate-900 leading-none italic uppercase tracking-tight">
              Fórmula{' '}
              <span className="transition-colors duration-300" style={{ color: accentColor }}>
                1
              </span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-lg font-medium max-w-2xl mx-auto leading-relaxed mb-4">
              {selectedTeam
                ? `Sublimación full color estilo ${activeTeam?.name}. Personalización de nombre y número incluida por $70.000 COP.`
                : 'Diseñadas para fanáticos del automovilismo. Sublimación full color, personalizables y confeccionadas bajo pedido en Barranquilla.'}
            </p>

            {!selectedTeam && (
              <p className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider tabular-nums">
                {Object.keys(teamColors).length} modelos disponibles · $70.000 COP precio final · Personalización incluida
              </p>
            )}

            {/* Team Selector Filter Bar */}
            <div className="mt-8 max-w-6xl mx-auto">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                Filtrar por escudería
              </p>
              <div className="flex md:flex-wrap md:justify-center gap-2 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
                <button
                  type="button"
                  onClick={() => setSelectedTeam(null)}
                  className={`shrink-0 min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border ${
                    !selectedTeam
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:text-slate-900'
                  }`}
                >
                  Todas ({mockProducts.length})
                </button>
                {Object.entries(teamColors).map(([id, team]) => {
                  const isSelected = selectedTeam === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedTeam(id)}
                      className={`shrink-0 min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border inline-flex items-center gap-2 ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:text-slate-900'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-slate-200"
                        style={{ backgroundColor: team.primary }}
                      />
                      {team.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-gradient-to-br from-slate-50 to-white border-b border-slate-200 py-14 sm:py-20 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-display font-extrabold mb-3 uppercase tracking-tight text-slate-900 italic">
              Zona <span className="text-[#E10600]">Deportiva</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-lg font-medium max-w-2xl mx-auto">
              Camisetas deportivas y diseños a pedido en Barranquilla.
            </p>
          </div>
        </section>
      )}

      <div className="bg-gradient-to-b from-slate-50/70 via-white to-rose-50/30 bg-speed-lines">
      <div className="max-w-7xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Quick non-intrusive AI Assistant Banner */}
        {isF1 && onOpenAssistant && (
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#E10600]" />
              </div>
              <div>
                <p className="font-display font-extrabold text-base sm:text-lg text-slate-900 uppercase italic leading-tight">
                  ¿Indeciso o buscas un regalo?
                </p>
                <p className="text-xs sm:text-sm text-slate-600">
                  Nuestro asesor con IA compara modelos del catálogo según tu talla y estilo.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="cursor-pointer w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#E10600] hover:bg-red-700 hover:-translate-y-0.5 text-white text-xs font-extrabold uppercase italic tracking-wider transition-all shrink-0 whitespace-nowrap shadow-sm"
            >
              Encuentra tu camiseta con IA
            </button>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
          {!isF1 && (
            <Link
              to="/personaliza"
              className="group bg-slate-50 rounded-2xl p-6 flex flex-col justify-between border border-slate-200 hover:border-slate-300 hover:-translate-y-1 hover:shadow-lg transition-all min-h-[420px]"
            >
              <div>
                <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center mb-4 text-[#E10600]">
                  <Filter className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-display font-extrabold text-slate-900 uppercase italic leading-tight mb-2">
                  Tu Diseño Aquí
                </h3>
                <p className="text-slate-600 font-medium text-sm">
                  Sube tu imagen o idea personalizada.
                </p>
              </div>
              <div>
                <div className="text-slate-900 font-extrabold text-2xl mb-4 tabular-nums">
                  $75.000 COP
                </div>
                <div className="w-full py-3 bg-[#E10600] text-white rounded-xl font-bold text-center group-hover:bg-red-700 transition-colors">
                  Crear Ahora
                </div>
              </div>
            </Link>
          )}

          {displayProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={category}
              isF1={isF1}
              teamColor={
                isF1
                  ? selectedTeam
                    ? teamColors[selectedTeam]?.primary
                    : teamColors[product.id]?.primary
                  : undefined
              }
            />
          ))}

          {displayProducts.length === 0 && (
            <div className="col-span-full text-center py-20 text-slate-500">
              <p className="text-lg font-medium">No se encontraron productos en esta categoría.</p>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default Catalog;
