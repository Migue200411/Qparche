import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, SlidersHorizontal, ArrowRight, AlertCircle, Check } from 'lucide-react';
import { ShirtSize } from '../types';
import { F1_STORE_PRODUCTS, buildWhatsappOrderUrl } from '../data/collectionsData';
import SizeSelector from './SizeSelector';

const F1QuickConfigurator: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('f14');
  const [selectedSize, setSelectedSize] = useState<ShirtSize | null>(null);
  const [customName, setCustomName] = useState<string>('');
  const [customNumber, setCustomNumber] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedProduct =
    F1_STORE_PRODUCTS.find((p) => p.id === selectedId) || F1_STORE_PRODUCTS[0];

  const handleOrder = () => {
    if (!selectedSize) {
      setErrorMsg('Selecciona tu talla (S–XXL) para armar el pedido por WhatsApp.');
      return;
    }

    setErrorMsg(null);
    const url = buildWhatsappOrderUrl({
      productName: selectedProduct.name,
      team: selectedProduct.team,
      garmentType: 'Camiseta F1 personalizada',
      size: selectedSize,
      priceCop: selectedProduct.price,
      customName: customName.trim(),
      customNumber: customNumber.trim(),
    });

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-[0_20px_55px_rgba(17,17,17,0.08)] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Preview */}
        <div className="lg:col-span-5 bg-[#111111] text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-[90px] opacity-30 transition-colors duration-500"
            style={{ backgroundColor: selectedProduct.accentColor }}
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#E10600]">
                Vista rápida de diseño
              </span>
              <span className="text-xs font-extrabold text-white bg-white/10 border border-white/15 px-3 py-1 rounded-lg tabular-nums">
                $70.000 COP
              </span>
            </div>

            <div className="aspect-[4/5] max-h-[380px] mx-auto rounded-2xl overflow-hidden bg-slate-900 border border-white/15 relative">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover object-top"
              />
              {/* Live custom dorsal preview strip */}
              {(customName.trim() || customNumber.trim()) && (
                <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#111111]/90 backdrop-blur-sm border border-white/20 px-4 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[9px] uppercase tracking-widest text-slate-400 font-bold">
                      Tu espalda
                    </span>
                    <span className="font-display font-extrabold text-lg uppercase italic tracking-wide text-white">
                      {customName.trim() || 'TU NOMBRE'}
                    </span>
                  </div>
                  <span
                    className="font-display font-extrabold text-3xl italic tabular-nums"
                    style={{ color: selectedProduct.accentColor }}
                  >
                    #{customNumber.trim() || '00'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="relative z-10 mt-5 pt-4 border-t border-white/15 flex items-center justify-between gap-3 text-xs text-slate-300">
            <span>{selectedProduct.name}</span>
            <Link
              to={selectedProduct.route}
              className="text-white hover:text-[#E10600] font-bold underline underline-offset-4 whitespace-nowrap"
            >
              Ver galería completa
            </Link>
          </div>
        </div>

        {/* Right Interactive Controls */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            {/* Step 1: Design selector */}
            <div>
              <label
                htmlFor="f1-config-select"
                className="block text-xs font-extrabold uppercase tracking-[0.16em] text-[#111111] mb-2.5"
              >
                1. Selecciona diseño F1 (15 modelos disponibles)
              </label>
              <select
                id="f1-config-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full min-h-[48px] bg-slate-50 border border-slate-300 focus:border-[#E10600] focus:bg-white rounded-xl px-4 py-3 text-sm font-bold text-[#111111] outline-none transition-colors"
              >
                {F1_STORE_PRODUCTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} — ${item.price.toLocaleString('es-CO')} COP
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Name & Dorsal */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="f1-custom-name"
                  className="block text-xs font-extrabold uppercase tracking-[0.16em] text-[#111111] mb-2"
                >
                  2. Nombre en espalda (incluido)
                </label>
                <input
                  id="f1-custom-name"
                  type="text"
                  maxLength={18}
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value.toUpperCase())}
                  placeholder="Ej: CHECO, VERSTAPPEN o TU NOMBRE"
                  className="w-full min-h-[48px] bg-slate-50 border border-slate-300 focus:border-[#E10600] focus:bg-white rounded-xl px-4 py-2.5 text-sm font-semibold uppercase text-[#111111] placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="f1-custom-number"
                  className="block text-xs font-extrabold uppercase tracking-[0.16em] text-[#111111] mb-2"
                >
                  Número / Dorsal
                </label>
                <input
                  id="f1-custom-number"
                  type="text"
                  inputMode="numeric"
                  maxLength={3}
                  value={customNumber}
                  onChange={(e) => setCustomNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 3))}
                  placeholder="Ej: 11"
                  className="w-full min-h-[48px] bg-slate-50 border border-slate-300 focus:border-[#E10600] focus:bg-white rounded-xl px-4 py-2.5 text-sm font-extrabold tabular-nums text-[#111111] placeholder:font-normal placeholder:text-slate-400 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Step 3: Size */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-[0.16em] text-[#111111] mb-2.5">
                3. Elige tu talla *
              </label>
              <SizeSelector
                selectedSize={selectedSize}
                onSizeChange={(s) => {
                  setSelectedSize(s);
                  setErrorMsg(null);
                }}
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#E10600]" />
                Sublimación full color incluida
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#E10600]" />
                Confección en 2 a 3 días hábiles
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#E10600]" />
                Reserva 50% · Saldo contra entrega
              </span>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-[#E10600] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleOrder}
              className="flex-1 min-h-[54px] px-6 py-3.5 rounded-xl bg-[#E10600] hover:bg-red-700 text-white font-extrabold text-sm sm:text-base uppercase italic tracking-wide flex items-center justify-center gap-2.5 shadow-[0_8px_22px_rgba(225,6,0,0.22)] transition-all hover:-translate-y-0.5"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              Pedir Camiseta Personalizada
            </button>

            <Link
              to="/personaliza"
              className="min-h-[54px] px-5 py-3.5 rounded-xl bg-[#111111] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#E10600] shrink-0" />
              Subir diseño propio ($75.000)
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default F1QuickConfigurator;
