import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Instagram, Truck, HelpCircle, PackageCheck, CreditCard } from 'lucide-react';

const Footer: React.FC = () => {
  const waNumber = '573004945790';
  const [faqOpen, setFaqOpen] = useState(false);

  const faqs = [
    {
      q: '¿Cómo funciona la personalización?',
      a: 'Al hacer tu pedido, nos indicas el nombre y número que quieres llevar en la espalda. Lo estampamos en tipografía motorsport sin costo adicional.',
    },
    {
      q: '¿Cómo son las condiciones de entrega?',
      a: 'Entrega gratis en Barranquilla y Soledad. Para el resto de Colombia despachamos por transportadora nacional con pago de flete contra entrega.',
    },
    {
      q: '¿Cómo es la forma de pago?',
      a: 'Trabajamos con reserva del 50 % para iniciar confección (Nequi, Daviplata o Bancolombia) y el 50 % restante se cancela al recibir tu camiseta.',
    },
    {
      q: '¿Cuánto tiempo tarda la confección?',
      a: 'Nuestros modelos se confeccionan bajo pedido en taller local en un tiempo aproximado de 2 a 3 días hábiles.',
    },
  ];

  return (
    <footer className="bg-slate-50 text-slate-900 border-t border-slate-200 mt-auto relative">
      {/* Subtle racing metallic strip */}
      <div className="h-1 w-full bg-gradient-to-r from-slate-200 via-[#E10600] to-slate-200" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12 border-b border-slate-200">
          {/* Col 1: Marca */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
              <div className="w-10 h-10 rounded-full overflow-hidden ring-1 ring-slate-200 shadow-sm bg-white shrink-0">
                <img
                  src="/assets/aistudio/image_83ebc3f2.png"
                  alt="Q'Parche Logo"
                  className="w-full h-full object-cover scale-[1.08]"
                />
              </div>
              <span className="text-2xl font-display font-extrabold text-slate-900 italic uppercase tracking-tight">
                Q&apos;<span className="text-[#E10600]">Parche</span>
              </span>
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Camisetas inspiradas en el automovilismo, personalizadas con tu nombre y número. Confección bajo pedido para fanáticos de la velocidad.
            </p>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Barranquilla · Colombia
            </p>
          </div>

          {/* Col 2: Explorar */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-900 mb-4">
              Explorar
            </h4>
            <ul className="space-y-3 text-sm font-medium">
              <li>
                <Link to="/f1" className="text-slate-600 hover:text-[#E10600] transition-colors">
                  Catálogo Fórmula 1
                </Link>
              </li>
              <li>
                <Link to="/crear" className="text-slate-600 hover:text-[#E10600] transition-colors">
                  Personalizar / Sube tu Diseño
                </Link>
              </li>
              <li>
                <Link to="/info" className="text-slate-600 hover:text-[#E10600] transition-colors">
                  Envíos, Tiempos y Garantía
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setFaqOpen((prev) => !prev)}
                  className="text-slate-600 hover:text-[#E10600] transition-colors inline-flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4 text-[#E10600]" />
                  Preguntas Frecuentes
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Entregas y Pagos */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-900 mb-4">
              Entregas y Pagos
            </h4>
            <ul className="space-y-3.5 text-xs sm:text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 block font-bold">Barranquilla y Soledad</strong>
                  Envío gratis en el área metropolitana.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <PackageCheck className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 block font-bold">Envíos Nacionales</strong>
                  Despachos a toda Colombia vía Interrapidísimo.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CreditCard className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 block font-bold">Reserva 50 / 50</strong>
                  Anticipo del 50 % y saldo al recibir.
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Canales */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-900 mb-4">
              Contacto y Comunidad
            </h4>
            <div className="space-y-3">
              <a
                href="https://www.instagram.com/qparche.f1"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 text-slate-800 hover:border-slate-300 hover:shadow-sm transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center text-white shrink-0">
                  <Instagram className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Instagram</span>
                  <span className="text-xs font-bold text-slate-900 group-hover:text-[#E10600] transition-colors">@qparche.f1</span>
                </div>
              </a>

              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Hola Q'Parche, quiero consultar sobre las camisetas de F1.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 text-slate-800 hover:border-emerald-300 hover:shadow-sm transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">WhatsApp Directo</span>
                  <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors tabular-nums">+57 300 494 5790</span>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        {faqOpen && (
          <div className="py-8 border-b border-slate-200">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-display font-extrabold text-slate-900 uppercase italic tracking-tight flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#E10600]" />
                  Preguntas Frecuentes
                </h4>
                <button
                  type="button"
                  onClick={() => setFaqOpen(false)}
                  className="text-xs text-slate-600 hover:text-slate-900 uppercase font-bold px-3 py-1.5 rounded-lg border border-slate-200 bg-white"
                >
                  Cerrar
                </button>
              </div>
              <div className="space-y-3">
                {faqs.map((f, i) => (
                  <div key={i} className="p-4 rounded-xl bg-white border border-slate-200">
                    <p className="font-bold text-sm text-slate-900 mb-1.5">{f.q}</p>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Q&apos;Parche. Todos los derechos reservados.</p>
          <p className="text-[11px] max-w-md text-slate-500">
            Marca colombiana independiente inspirada en la cultura del automovilismo. Sin afiliación oficial con escuderías o campeonatos.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
