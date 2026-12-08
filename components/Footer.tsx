import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Instagram, Truck, HelpCircle, PackageCheck, CreditCard } from 'lucide-react';
import { WA_NUMBER } from '../data/collectionsData';

const Footer: React.FC = () => {
  const [faqOpen, setFaqOpen] = useState(false);

  const faqs = [
    {
      q: '¿Qué modalidades de buzos ofrecen?',
      a: 'Ofrecemos dos opciones bajo pedido para Ferrari, Mercedes, McLaren, Red Bull y Cadillac: Buzo deportivo ($84.900 COP) y Buzo Burda ($99.900 COP).',
    },
    {
      q: '¿Qué referencia de polos manejan?',
      a: 'Manejamos exclusivamente Polo Polux ($74.900 COP) en diseños inspirados en Ferrari, Mercedes, McLaren, Red Bull y Cadillac.',
    },
    {
      q: '¿Cómo funciona la personalización en camisetas F1?',
      a: 'Todas las camisetas F1 ($70.000 COP) incluyen nombre y dorsal en la espalda sin costo adicional. También puedes subir tu propio diseño por $75.000 COP.',
    },
    {
      q: '¿Cómo son los envíos y pagos?',
      a: 'Envío gratis en Barranquilla y Soledad; despachos nacionales vía Interrapidísimo con flete contra entrega ($10.000 - $15.000 COP). Reserva con el 50% (Nequi, Daviplata o Bancolombia) y saldo al recibir.',
    },
  ];

  return (
    <footer className="bg-[#111111] text-white border-t border-slate-800 mt-auto relative">
      <div className="h-1 w-full bg-gradient-to-r from-[#E10600] via-white/20 to-[#E10600]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          {/* Col 1: Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
              <div className="w-10 h-10 rounded-full overflow-hidden ring-1 ring-white/20 shadow-sm bg-white shrink-0">
                <img
                  src="/assets/aistudio/image_83ebc3f2.png"
                  alt="Q'Parche Logo"
                  className="w-full h-full object-cover scale-[1.08]"
                />
              </div>
              <div>
                <span className="text-2xl font-display font-extrabold text-white italic uppercase tracking-tight block leading-none">
                  Q&apos;<span className="text-[#E10600]">Parche</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  Motorsport &amp; Sportswear
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              Tu estilo, tu equipo y tu pasión. Camisetas F1 personalizadas, buzos y polos Polux confeccionados bajo pedido para fanáticos de la velocidad.
            </p>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Barranquilla · Envíos a toda Colombia
            </p>
          </div>

          {/* Col 2: Colecciones */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-white mb-4">
              Colecciones
            </h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link to="/camisetas" className="text-slate-300 hover:text-[#E10600] transition-colors">
                  Camisetas Fórmula 1 ($70.000)
                </Link>
              </li>
              <li>
                <Link to="/buzos" className="text-slate-300 hover:text-[#E10600] transition-colors">
                  Buzos Deportivos y Burda
                </Link>
              </li>
              <li>
                <Link to="/polos" className="text-slate-300 hover:text-[#E10600] transition-colors">
                  Polos Polux ($74.900)
                </Link>
              </li>
              <li>
                <Link to="/personaliza" className="text-slate-300 hover:text-[#E10600] transition-colors">
                  Personaliza / Sube tu Diseño
                </Link>
              </li>
              <li>
                <Link to="/info" className="text-slate-300 hover:text-[#E10600] transition-colors">
                  Envíos, Tiempos y Pagos
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setFaqOpen((prev) => !prev)}
                  className="text-slate-300 hover:text-[#E10600] transition-colors inline-flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4 text-[#E10600]" />
                  Preguntas Frecuentes
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Entregas y Pagos */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-white mb-4">
              Entregas y Pagos
            </h4>
            <ul className="space-y-3.5 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block font-bold">Barranquilla y Soledad</strong>
                  Envío gratis en el área metropolitana.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <PackageCheck className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block font-bold">Envíos Nacionales</strong>
                  Despachos vía Interrapidísimo a toda Colombia.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CreditCard className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block font-bold">Reserva 50 / 50</strong>
                  Nequi, Daviplata o Bancolombia · Saldo al recibir.
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Canales */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-white mb-4">
              Contacto y Comunidad
            </h4>
            <div className="space-y-3">
              <a
                href="https://www.instagram.com/qparche.f1"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 text-white hover:border-white/25 hover:bg-white/10 transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center text-white shrink-0">
                  <Instagram className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Instagram
                  </span>
                  <span className="text-xs font-bold text-white group-hover:text-[#E10600] transition-colors">
                    @qparche.f1
                  </span>
                </div>
              </a>

              <a
                href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hola Q'Parche, quiero consultar sobre las prendas Motorsport & Sportswear.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 text-white hover:border-emerald-400/50 hover:bg-white/10 transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    WhatsApp Directo
                  </span>
                  <span className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors tabular-nums">
                    +57 300 494 5790
                  </span>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* FAQ Drawer */}
        {faqOpen && (
          <div className="py-8 border-b border-white/10">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-display font-extrabold text-white uppercase italic tracking-tight flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#E10600]" />
                  Preguntas Frecuentes
                </h4>
                <button
                  type="button"
                  onClick={() => setFaqOpen(false)}
                  className="text-xs text-white uppercase font-bold px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10"
                >
                  Cerrar
                </button>
              </div>
              <div className="space-y-3">
                {faqs.map((f, i) => (
                  <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="font-bold text-sm text-white mb-1.5">{f.q}</p>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} Q&apos;Parche · Motorsport &amp; Sportswear.</p>
          <p className="text-[11px] max-w-md text-slate-400">
            Marca colombiana independiente inspirada en la cultura del automovilismo. Sin afiliación oficial con escuderías o campeonatos.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
