import React from 'react';
import { Clock, MapPin, CreditCard, ShieldCheck, Sparkles, CheckCircle2, XCircle } from 'lucide-react';

const Info: React.FC = () => {
  return (
    <div className="relative overflow-hidden min-h-screen bg-white text-slate-900">
      <section className="bg-gradient-to-b from-slate-50 via-white to-white bg-circuit-grid py-12 sm:py-16 px-4 border-b border-slate-200">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-2">
            Transparencia Q&apos;Parche
          </p>
          <h1 className="font-display font-extrabold text-slate-900 mb-3 uppercase italic text-4xl sm:text-6xl leading-none tracking-tight">
            Información Clara
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium max-w-2xl mx-auto">
            Sin letras chiquitas: tiempos de confección, cobertura de envíos y garantía.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto py-12 sm:py-16 px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Sublimation Highlight */}
        <div className="mb-10 bg-slate-50 rounded-3xl p-7 sm:p-10 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-6 sm:gap-8 text-center md:text-left">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center shrink-0">
            <Sparkles className="w-8 h-8 text-[#E10600]" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mb-2 uppercase italic tracking-tight">
              Impresión por Sublimación
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-medium">
              Colores vivos y de alto contraste integrados directamente en la fibra de la tela: el estampado no se despega, no se cuartea y mantiene la frescura de la prenda.
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:gap-8 md:grid-cols-2">
          {/* Shipping */}
          <div className="bg-white p-7 sm:p-9 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-6 text-[#E10600] border border-red-200">
              <MapPin className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mb-5 uppercase italic tracking-tight">
              Envíos
            </h2>
            <ul className="space-y-4 text-slate-600 text-sm sm:text-base">
              <li className="flex justify-between items-center border-b border-slate-200 pb-3.5 gap-3">
                <span>Barranquilla / Soledad</span>
                <span className="font-extrabold text-emerald-700 whitespace-nowrap">Envío incluido</span>
              </li>
              <li className="flex justify-between items-center border-b border-slate-200 pb-3.5 gap-3">
                <span>Otras ciudades (Interrapidísimo)</span>
                <span className="font-extrabold text-slate-900 tabular-nums whitespace-nowrap">$10.000 - $15.000</span>
              </li>
              <li className="text-xs sm:text-sm text-slate-500 pt-1 font-medium">
                *Precio transparente: el envío nacional se cancela contra entrega a la transportadora.
              </li>
            </ul>
          </div>

          {/* Times & Collections */}
          <div className="bg-white p-7 sm:p-9 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-6 text-[#E10600] border border-red-200">
              <Clock className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mb-4 uppercase italic tracking-tight">
              Tiempos y Precios
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mb-5 leading-relaxed">
              No manejamos inventario acumulado; cada prenda se confecciona bajo pedido especialmente para ti.
            </p>
            <ul className="space-y-3 text-slate-700 text-sm sm:text-base">
              <li className="flex items-center justify-between py-2 border-b border-slate-100 gap-2">
                <span className="font-bold text-slate-900">Camisetas F1 ($70.000 COP)</span>
                <span className="font-semibold text-slate-600 tabular-nums">2 a 3 días hábiles</span>
              </li>
              <li className="flex items-center justify-between py-2 border-b border-slate-100 gap-2">
                <span className="font-bold text-slate-900">Buzo deportivo ($84.900) / Burda ($99.900)</span>
                <span className="font-semibold text-slate-600 tabular-nums">Bajo pedido</span>
              </li>
              <li className="flex items-center justify-between py-2 border-b border-slate-100 gap-2">
                <span className="font-bold text-slate-900">Polo Polux ($74.900 COP)</span>
                <span className="font-semibold text-slate-600 tabular-nums">Bajo pedido</span>
              </li>
              <li className="flex items-center justify-between py-2 gap-2">
                <span className="font-bold text-slate-900">Diseño Propio ($75.000 COP)</span>
                <span className="font-semibold text-slate-600 tabular-nums">3 a 5 días hábiles</span>
              </li>
            </ul>
          </div>

          {/* Payments */}
          <div className="bg-white p-7 sm:p-9 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-6 text-[#E10600] border border-red-200">
              <CreditCard className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mb-4 uppercase italic tracking-tight">
              Formas de Pago
            </h2>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
              Medios habilitados: Nequi · Daviplata · Bancolombia
            </p>
            <div className="space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900">Reserva 50 / 50:</strong> reservas con el 50 % para iniciar confección en camisetas F1, buzos o polos Polux y pagas el 50 % restante al recibir.
              </p>
              <p>
                <strong className="text-slate-900">Diseños propios ($75.000 COP):</strong> 50 % de anticipo al aprobar el diseño y saldo al finalizar antes de entregar o despachar.
              </p>
            </div>
          </div>

          {/* Guarantee */}
          <div className="bg-white p-7 sm:p-9 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-6 text-[#E10600] border border-red-200">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mb-4 uppercase italic tracking-tight">
              Garantía de Calidad
            </h2>
            <div className="text-slate-600 space-y-4 text-sm sm:text-base leading-relaxed">
              <p className="flex items-start gap-2.5">
                <XCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">Prendas personalizadas:</strong> no tienen cambio por talla o diseño una vez aprobadas y confeccionadas a medida.
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">Respaldo total en confección:</strong> si tu camiseta llega con algún defecto de costura o sublimado, la reemplazamos sin costo reportando dentro de los primeros 3 días.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Info;