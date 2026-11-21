import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Instagram, Truck, HelpCircle, ChevronDown, Shirt } from 'lucide-react';

const Footer: React.FC = () => {
  const waNumber = "573004945790";
  const [faqOpen, setFaqOpen] = useState(false);

  const faqs = [
    {
      q: '¿Cómo funciona la personalización?',
      a: 'Al hacer tu pedido, nos indicas el nombre y número que quieres llevar en la espalda. Lo estampamos en tipografía motorsport sin costo adicional.'
    },
    {
      q: '¿Cómo son las condiciones de entrega?',
      a: 'Entrega gratis en Barranquilla y Soledad. Para el resto de Colombia despachamos por transportadora nacional con pago de flete contra entrega.'
    },
    {
      q: '¿Cómo es la forma de pago?',
      a: 'Trabajamos con reserva del 50 % para iniciar confección (Nequi, Daviplata o Bancolombia) y el 50 % restante se cancela al recibir tu camiseta.'
    },
    {
      q: '¿Cuánto tiempo tarda la confección?',
      a: 'Nuestros modelos se confeccionan bajo pedido en taller local en un tiempo aproximado de 2 a 3 días hábiles.'
    }
  ];

  return (
    <footer className="bg-[#0b0e14] text-white border-t border-white/[0.08] mt-auto relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12 border-b border-white/[0.08]">
          
          {/* Col 1: Marca */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2 group mb-4">
              <div className="p-1.5 rounded-lg bg-[#E10600]/10 border border-[#E10600]/20">
                <Shirt className="h-5 w-5 text-[#E10600]" />
              </div>
              <span className="text-2xl font-display font-black text-white italic tracking-tight">
                Q'<span className="text-[#E10600]">Parche</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-medium mb-4">
              Camisetas inspiradas en Fórmula 1, personalizadas con tu nombre y número. Confección en Barranquilla para apasionados del motorsport.
            </p>
            <span className="inline-block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Barranquilla · Colombia
            </span>
          </div>

          {/* Col 2: Navegación */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-4 italic">
              Explorar
            </h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link to="/f1" className="text-slate-400 hover:text-white transition-colors">
                  Catálogo F1
                </Link>
              </li>
              <li>
                <Link to="/crear" className="text-slate-400 hover:text-white transition-colors">
                  Personalizar / Sube tu Diseño
                </Link>
              </li>
              <li>
                <Link to="/info" className="text-slate-400 hover:text-white transition-colors">
                  Información y Envíos
                </Link>
              </li>
              <li>
                <button
                  onClick={() => setFaqOpen(!faqOpen)}
                  className="text-slate-400 hover:text-[#E10600] transition-colors inline-flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4" />
                  Preguntas Frecuentes
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Información de Entregas */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-4 italic">
              Entregas y Pagos
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-400 font-medium">
              <li className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block font-bold">Barranquilla y Soledad</strong>
                  Envío gratis en el área metropolitana.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#E10600] shrink-0 mt-1.5" />
                <span>
                  <strong className="text-white block font-bold">Envíos Nacionales</strong>
                  Despachos a todo el país vía Interrapidísimo.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-white/40 shrink-0 mt-1.5" />
                <span>
                  <strong className="text-white block font-bold">Pago 50 / 50</strong>
                  Reserva con el 50 % y paga el saldo al recibir.
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Canales y Comunidad */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-4 italic">
              Contacto y Comunidad
            </h4>
            <div className="space-y-3 text-sm">
              <a
                href="https://www.instagram.com/qparche.f1"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-300 hover:text-white hover:border-white/20 transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center text-white shrink-0">
                  <Instagram className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Instagram</span>
                  <span className="text-xs font-bold text-white group-hover:text-pink-400 transition-colors">@qparche.f1</span>
                </div>
              </a>

              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Hola Q'Parche, quiero consultar sobre las camisetas de F1.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-300 hover:text-white hover:border-white/20 transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">WhatsApp Directo</span>
                  <span className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">+57 300 494 5790</span>
                </div>
              </a>
            </div>
          </div>

        </div>

        {/* Sección desplegable de FAQ accesible desde el footer */}
        {faqOpen && (
          <div className="py-8 border-b border-white/[0.08] animate-in fade-in duration-300">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-base font-black text-white uppercase italic tracking-tight flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#E10600]" />
                  Preguntas Frecuentes
                </h4>
                <button
                  onClick={() => setFaqOpen(false)}
                  className="text-xs text-slate-400 hover:text-white uppercase font-bold"
                >
                  Cerrar
                </button>
              </div>
              <div className="space-y-3">
                {faqs.map((f, i) => (
                  <div key={i} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                    <p className="font-bold text-sm text-white mb-1.5">{f.q}</p>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-medium">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} Q’Parche. Todos los derechos reservados.
          </p>
          <p className="text-[11px] max-w-md text-slate-400">
            Marca colombiana independiente inspirada en la cultura del automovilismo.
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
