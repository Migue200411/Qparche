import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ShieldCheck, Truck, CreditCard, Info as InfoIcon } from 'lucide-react';
import {
  BUZO_STORE_PRODUCTS,
  FIVE_LAUNCH_TEAMS,
  POLO_STORE_PRODUCTS,
} from '../data/collectionsData';
import GarmentProductCard from '../components/GarmentProductCard';

interface CollectionPageProps {
  collection: 'buzos' | 'polos';
  onOpenAssistant?: () => void;
}

const CollectionPage: React.FC<CollectionPageProps> = ({ collection, onOpenAssistant }) => {
  const [selectedTeamKey, setSelectedTeamKey] = useState<string | null>(null);
  const isBuzos = collection === 'buzos';
  const items = isBuzos ? BUZO_STORE_PRODUCTS : POLO_STORE_PRODUCTS;

  const filteredItems = selectedTeamKey
    ? items.filter((item) => item.teamKey === selectedTeamKey)
    : items;

  const activeTeam = selectedTeamKey
    ? FIVE_LAUNCH_TEAMS.find((t) => t.key === selectedTeamKey)
    : null;
  const accentColor = activeTeam?.accentColor || '#E10600';

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Motorsport Editorial Header */}
      <section className="relative bg-[#111111] text-white border-b border-slate-800 py-12 sm:py-16 px-4 overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-1.5 transition-colors duration-300"
          style={{ backgroundColor: accentColor }}
        />
        <div
          className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[300px] rounded-full blur-[120px] opacity-25 transition-colors duration-500"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-2">
            Nueva Colección · Motorsport &amp; Sportswear
          </p>
          <h1 className="text-5xl sm:text-7xl font-display font-extrabold uppercase italic tracking-tight leading-none mb-3">
            {isBuzos ? 'Buzos ' : 'Polos '}
            <span style={{ color: accentColor }}>{isBuzos ? 'Motorsport' : 'Polux'}</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-lg font-medium max-w-2xl mx-auto leading-relaxed mb-4">
            {isBuzos
              ? 'Disponibles bajo pedido en 5 escuderías seleccionadas. Elige entre Buzo deportivo ($84.900 COP) o Buzo Burda ($99.900 COP).'
              : 'Línea exclusiva Polo Polux ($74.900 COP) inspirada en 5 escuderías icónicas del automovilismo.'}
          </p>
          <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider tabular-nums">
            {isBuzos
              ? '5 escuderías · Buzo deportivo $84.900 · Buzo Burda $99.900 COP'
              : '5 escuderías · Referencia única Polo Polux · $74.900 COP'}
          </p>

          {/* Filter by 5 Launch Teams */}
          <div className="mt-8 max-w-4xl mx-auto">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
              Filtrar por escudería
            </p>
            <div className="flex md:flex-wrap md:justify-center gap-2 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
              <button
                type="button"
                onClick={() => setSelectedTeamKey(null)}
                className={`shrink-0 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border ${
                  !selectedTeamKey
                    ? 'bg-[#E10600] text-white border-[#E10600] shadow-sm'
                    : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                }`}
              >
                Todas ({items.length})
              </button>
              {FIVE_LAUNCH_TEAMS.map((team) => {
                const isSelected = selectedTeamKey === team.key;
                return (
                  <button
                    key={team.key}
                    type="button"
                    onClick={() => setSelectedTeamKey(team.key)}
                    className={`shrink-0 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border inline-flex items-center gap-2 ${
                      isSelected
                        ? 'bg-white text-[#111111] border-white shadow-sm'
                        : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: team.accentColor }}
                    />
                    {team.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Collection Content */}
      <div className="bg-slate-50/70 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Transparent Product Photography & Fabrication Notice */}
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                <InfoIcon className="w-5 h-5 text-[#E10600]" />
              </div>
              <div>
                <p className="font-bold text-sm text-[#111111]">
                  Confección bajo pedido en tallas S, M, L, XL y XXL
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  {isBuzos
                    ? 'Buzo deportivo ($84.900 COP) y Buzo Burda ($99.900 COP) se confeccionan como buzo base sin capucha (cuello redondo); elige modalidad y talla antes de pedir. Capucha opcional con costo adicional.'
                    : 'Todas las referencias Polo Polux ($74.900 COP) cuentan con cuello clásico con botonadura y confección bajo pedido en 2 a 3 días hábiles.'}
                </p>
              </div>
            </div>

            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="group cursor-pointer w-full md:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#E10600] hover:-translate-y-0.5 text-white text-xs font-extrabold uppercase italic tracking-wider transition-all inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-[#E10600] group-hover:text-white transition-colors" />
                Consultar con Asesor IA
              </button>
            )}
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredItems.map((product) => (
              <GarmentProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Honest commercial terms strip */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3">
              <Truck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-[#111111]">Envío gratis en Barranquilla y Soledad</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Resto de Colombia vía Interrapidísimo ($10.000 - $15.000 COP contra entrega).
                </p>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-[#E10600] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-[#111111]">Reserva del 50 % y saldo al recibir</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Pagos habilitados por Nequi, Daviplata o Bancolombia.
                </p>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-[#111111]">Confirmación directa antes de confeccionar</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Confirmamos detalles y talla contigo por WhatsApp antes de pasar a taller.
                </p>
              </div>
            </div>
          </div>

          {/* Cross-navigation */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/camisetas"
              className="min-h-[46px] px-6 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-[#111111] font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
            >
              Ver Camisetas F1 ($70.000)
              <ArrowRight className="w-4 h-4 text-[#E10600]" />
            </Link>
            <Link
              to={isBuzos ? '/polos' : '/buzos'}
              className="min-h-[46px] px-6 py-3 rounded-xl bg-[#111111] hover:bg-[#E10600] text-white font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
            >
              {isBuzos ? 'Explorar Polos Polux ($74.900)' : 'Explorar Buzos ($84.900 / $99.900)'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollectionPage;
