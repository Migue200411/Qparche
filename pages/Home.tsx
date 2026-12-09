import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageCircle,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Truck,
  CreditCard,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import ImageViewer from '../components/ImageViewer';
import ShirtAssistant from '../components/ShirtAssistant';
import F1QuickConfigurator from '../components/F1QuickConfigurator';
import {
  BUZO_STORE_PRODUCTS,
  COMMERCIAL_TRUST_CONFIG,
  F1_STORE_PRODUCTS,
  FIVE_LAUNCH_TEAMS,
  POLO_STORE_PRODUCTS,
  WA_NUMBER,
} from '../data/collectionsData';

interface HomeProps {
  onOpenAssistant?: () => void;
}

const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
  "Hola Q'Parche, quiero información y asesoría para hacer un pedido."
)}`;

const featuredCamisetas = [
  F1_STORE_PRODUCTS.find((p) => p.id === 'f15')!,
  F1_STORE_PRODUCTS.find((p) => p.id === 'f13')!,
  F1_STORE_PRODUCTS.find((p) => p.id === 'f14')!,
  F1_STORE_PRODUCTS.find((p) => p.id === 'f7')!,
];

const newCollectionHighlights = [
  BUZO_STORE_PRODUCTS.find((p) => p.id === 'buzo-cadillac')!,
  BUZO_STORE_PRODUCTS.find((p) => p.id === 'buzo-ferrari')!,
  BUZO_STORE_PRODUCTS.find((p) => p.id === 'buzo-redbull')!,
  POLO_STORE_PRODUCTS.find((p) => p.id === 'polo-mercedes')!,
  POLO_STORE_PRODUCTS.find((p) => p.id === 'polo-mclaren')!,
];

const customerStories = [
  {
    image: '/images/social/speed-wash-1.jpg?v=1',
    alt: 'Cliente Speed Wash con camisetas personalizadas Q Parche',
    name: 'Speed Wash',
    model: 'Uniformes de Equipo',
    quote: 'Camisetas personalizadas para todo el equipo listas en pista.',
  },
  {
    image: '/images/social/migue-1.jpg?v=1',
    alt: 'Cliente Migue N. con camiseta Red Bull Racing',
    name: 'Migue N.',
    model: 'Red Bull Racing #1',
    quote: 'La personalización con mi nombre quedó exacta y la tela es muy fresca.',
  },
  {
    image: '/images/social/chat-2.png?v=1',
    alt: 'Reseña de clienta María L.',
    name: 'María L.',
    model: 'Red Bull Racing',
    quote: 'Queda súper chévere, los colores y los detalles se ven impecables.',
  },
];

const faqItems = [
  {
    q: '¿Qué tallas manejan en camisetas, buzos y polos?',
    a: 'Todas nuestras referencias se confeccionan bajo pedido en tallas S, M, L, XL y XXL. Si necesitas orientación sobre medidas específicas antes de confirmar, nuestro equipo las valida contigo por WhatsApp.',
  },
  {
    q: '¿Qué diferencias hay entre los buzos y las polos disponibles?',
    a: 'En buzos ofrecemos dos modalidades bajo pedido para Ferrari, Mercedes, McLaren, Red Bull y Cadillac: Buzo deportivo ($84.900 COP) y Buzo Burda ($99.900 COP). En polos manejamos exclusivamente la línea Polo Polux ($74.900 COP) para esas mismas 5 escuderías.',
  },
  {
    q: '¿Cómo funciona la personalización en las camisetas F1?',
    a: 'Todas las camisetas de Fórmula 1 ($70.000 COP) incluyen nombre y dorsal en la espalda sin costo adicional. También puedes subir tu propia imagen o diseño desde $75.000 COP en la sección Personaliza.',
  },
  {
    q: '¿Cuánto tiempo tarda la confección bajo pedido?',
    a: 'No manejamos inventario acumulado; cada prenda se elabora especialmente para ti. Los modelos del catálogo toman entre 2 y 3 días hábiles y los diseños personalizados propios entre 3 y 5 días hábiles.',
  },
  {
    q: '¿Cómo se realizan los pagos y envíos en Colombia?',
    a: 'Trabajamos con reserva del 50 % por Nequi, Daviplata o Bancolombia y el 50 % restante contra entrega o antes del despacho nacional. En Barranquilla y Soledad el envío es gratis; al resto de Colombia despachamos por Interrapidísimo ($10.000 - $15.000 COP contra entrega).',
  },
];

const Home: React.FC<HomeProps> = ({ onOpenAssistant }) => {
  const [selectedStoryIdx, setSelectedStoryIdx] = useState<number | null>(null);
  const [activeStoryMobile, setActiveStoryMobile] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const handleMobileScroll = () => {
    if (carouselRef.current) {
      const scrollPos = carouselRef.current.scrollLeft;
      const cardWidth = carouselRef.current.offsetWidth * 0.85;
      const idx = Math.round(scrollPos / cardWidth);
      setActiveStoryMobile(Math.min(idx, customerStories.length - 1));
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-body bg-white text-[#111111]">
      {/* ══════════════════════════════════════════════════════
          1. HERO PRINCIPAL — EDITORIAL MOTORSPORT & SPORTSWEAR
      ══════════════════════════════════════════════════════ */}
      <section className="relative bg-[#111111] text-white border-b border-slate-800 overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-[440px] h-[440px] rounded-full blur-[130px] opacity-25"
          style={{ backgroundColor: '#E10600' }}
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy & Dual CTAs */}
            <div className="lg:col-span-6 text-left">
              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-3">
                Q&apos;Parche · Motorsport &amp; Sportswear
              </p>

              <h1 className="font-display font-extrabold text-white italic uppercase text-5xl sm:text-7xl xl:text-[84px] tracking-tight leading-[0.9] mb-5">
                Viste tu <span className="text-[#E10600]">pasión.</span>
              </h1>

              <p className="text-slate-300 text-base sm:text-lg font-medium leading-relaxed max-w-xl mb-7">
                Tu estilo, tu equipo y tu pasión. Descubre nuestra colección Motorsport &amp; Sportswear en camisetas F1 personalizadas, buzos y polos Polux confeccionados bajo pedido.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8">
                <a
                  href="#colecciones"
                  className="min-h-[52px] px-7 py-3.5 rounded-xl text-sm sm:text-base font-extrabold text-white bg-[#E10600] hover:bg-red-700 transition-all duration-200 flex items-center justify-center gap-2.5 uppercase italic tracking-wider shadow-[0_10px_26px_rgba(225,6,0,0.35)] hover:-translate-y-0.5"
                >
                  Explorar colección
                  <ArrowRight className="w-4 h-4" />
                </a>

                <Link
                  to="/camisetas"
                  className="min-h-[52px] px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-[#111111] bg-white hover:bg-slate-100 transition-all duration-200 flex items-center justify-center gap-2 tracking-wide hover:-translate-y-0.5"
                >
                  Ver camisetas F1
                  <ArrowUpRight className="w-4 h-4 text-[#E10600]" />
                </Link>
              </div>

              <div className="pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-300 font-semibold">
                <span>Camisetas F1 desde $70.000</span>
                <span className="text-white/30" aria-hidden="true">/</span>
                <span>Buzos y Polos Polux</span>
                <span className="text-white/30" aria-hidden="true">/</span>
                <span>Envío gratis Barranquilla y Soledad</span>
              </div>
            </div>

            {/* Right Editorial Motorsport Visual */}
            <div className="lg:col-span-6">
              <div className="group relative rounded-3xl overflow-hidden border border-white/15 bg-[#161616] shadow-[0_28px_70px_rgba(0,0,0,0.45)] transition-all duration-500 hover:border-[#E10600]/60 hover:shadow-[0_32px_80px_rgba(225,6,0,0.22)]">
                <div className="h-1.5 w-full bg-[#E10600]" />
                <div className="aspect-[16/9] overflow-hidden relative bg-[#111111]">
                  <img
                    src="/assets/aistudio/image_f228029d.png"
                    alt="Moda Motorsport & Sportswear Q'Parche"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 will-change-transform"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#161616] via-[#161616]/35 to-transparent" />
                </div>
                <div className="px-5 py-4 sm:px-6 sm:py-5 bg-[#161616] border-t border-white/10 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1">
                      Colección 2026
                    </p>
                    <p className="font-display font-extrabold text-xl sm:text-2xl uppercase italic text-white leading-none">
                      Pista &amp; Streetwear bajo pedido
                    </p>
                  </div>
                  <Link
                    to="/buzos"
                    className="group/btn min-h-[40px] px-4 py-2 rounded-xl bg-white/95 hover:bg-[#E10600] text-[#111111] hover:text-white text-xs font-extrabold uppercase tracking-wider whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    Nuevo Drop
                    <ArrowRight className="w-3.5 h-3.5 text-[#E10600] group-hover/btn:text-white transition-colors" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          INDICADOR DE CONFIANZA COMERCIAL
      ══════════════════════════════════════════════════════ */}
      <section className="bg-slate-50 border-b border-slate-200 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {COMMERCIAL_TRUST_CONFIG.salesMilestone.confirmedByAdmin && (
                <p className="font-display font-extrabold text-lg sm:text-xl uppercase italic tracking-tight text-[#111111] tabular-nums">
                  {COMMERCIAL_TRUST_CONFIG.salesMilestone.label}
                </p>
              )}
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
              <p className="text-xs sm:text-sm font-bold text-slate-600">
                {COMMERCIAL_TRUST_CONFIG.headline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {COMMERCIAL_TRUST_CONFIG.pillars.map((pillar) => (
                <div
                  key={pillar}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#E10600] shrink-0" />
                  <span>{pillar}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          2. EXPLORA NUESTRAS COLECCIONES (3 TARJETAS VISUALES)
      ══════════════════════════════════════════════════════ */}
      <section id="colecciones" className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
                Líneas de producto
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#111111] italic uppercase tracking-tight leading-none">
                Explora nuestras colecciones.
              </h2>
            </div>
            <p className="text-slate-600 text-sm sm:text-base font-medium max-w-md">
              Tres líneas pensadas para la pista y la calle, confeccionadas bajo pedido en tallas S a XXL.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
            {/* Card 1: Camisetas F1 */}
            <Link
              to="/camisetas"
              className="group rounded-3xl overflow-hidden border border-slate-200 bg-slate-50 hover:border-[#E10600] transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-[0_8px_24px_rgba(17,17,17,0.05)]"
            >
              <div className="aspect-[4/5] relative overflow-hidden bg-white">
                <img
                  src="/images/f1/cadillac-gold-frontal.jpg?v=2"
                  alt="Camisetas F1 personalizadas Q Parche"
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3 bg-[#111111] text-white px-3 py-1 rounded-lg text-xs font-extrabold tabular-nums">
                  $70.000 COP
                </div>
                <div className="absolute bottom-0 inset-x-0 h-1 bg-[#E10600]" />
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between bg-white">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E10600] block mb-1">
                    15 modelos · Personalización incluida
                  </span>
                  <h3 className="font-display font-extrabold text-2xl text-[#111111] uppercase italic tracking-tight mb-2">
                    Camisetas F1
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    Ediciones inspiradas en las escuderías de Fórmula 1 con tu nombre y dorsal incluidos.
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#111111] group-hover:text-[#E10600] transition-colors">
                  Explorar Camisetas F1
                  <ArrowRight className="w-4 h-4 text-[#E10600]" />
                </span>
              </div>
            </Link>

            {/* Card 2: Buzos deportivos */}
            <Link
              to="/buzos"
              className="group rounded-3xl overflow-hidden border border-slate-200 bg-slate-50 hover:border-[#E10600] transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-[0_8px_24px_rgba(17,17,17,0.05)]"
            >
              <div className="aspect-[4/5] relative overflow-hidden bg-slate-100">
                <img
                  src="/images/collections/buzo-ferrari-modelo.jpg?v=2"
                  alt="Buzos deportivos y Buzos Burda Motorsport"
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3 bg-[#E10600] text-white px-3 py-1 rounded-lg text-xs font-extrabold tabular-nums">
                  Desde $84.900 COP
                </div>
                <div className="absolute bottom-0 inset-x-0 h-1 bg-[#111111]" />
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between bg-white">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E10600] block mb-1">
                    Deportivo ($84.900) · Burda ($99.900)
                  </span>
                  <h3 className="font-display font-extrabold text-2xl text-[#111111] uppercase italic tracking-tight mb-2">
                    Buzos deportivos
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    Lanzamiento en 5 escuderías seleccionadas: Ferrari, Mercedes, McLaren, Red Bull y Cadillac.
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#111111] group-hover:text-[#E10600] transition-colors">
                  Explorar Buzos
                  <ArrowRight className="w-4 h-4 text-[#E10600]" />
                </span>
              </div>
            </Link>

            {/* Card 3: Polos Polux */}
            <Link
              to="/polos"
              className="group rounded-3xl overflow-hidden border border-slate-200 bg-slate-50 hover:border-[#E10600] transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-[0_8px_24px_rgba(17,17,17,0.05)]"
            >
              <div className="aspect-[4/5] relative overflow-hidden bg-slate-100">
                <img
                  src="/images/collections/polo-mercedes-modelo.jpg"
                  alt="Polos Polux Motorsport Q Parche"
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3 bg-[#111111] text-white px-3 py-1 rounded-lg text-xs font-extrabold tabular-nums">
                  $74.900 COP
                </div>
                <div className="absolute bottom-0 inset-x-0 h-1 bg-[#E10600]" />
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between bg-white">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E10600] block mb-1">
                    Referencia única · Polo Polux
                  </span>
                  <h3 className="font-display font-extrabold text-2xl text-[#111111] uppercase italic tracking-tight mb-2">
                    Polos
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    Estilo clásico motorsport con cuello en 5 escuderías insignia bajo pedido.
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#111111] group-hover:text-[#E10600] transition-colors">
                  Explorar Polos Polux
                  <ArrowRight className="w-4 h-4 text-[#E10600]" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          3. COLECCIÓN DESTACADA — CAMISETAS F1 INSIGNIA
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-slate-50 bg-speed-lines border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
                Colección destacada
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#111111] italic uppercase tracking-tight leading-none">
                Camisetas Fórmula 1.
              </h2>
            </div>
            <Link
              to="/camisetas"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#111111] hover:text-[#E10600] transition-colors"
            >
              Ver los 15 modelos
              <ArrowRight className="w-4 h-4 text-[#E10600]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredCamisetas.map((prod) => (
              <Link
                key={prod.id}
                to={prod.route}
                className="group rounded-2xl overflow-hidden border border-slate-200 bg-white hover:border-[#111111] transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-[0_6px_20px_rgba(17,17,17,0.05)]"
              >
                <div className="aspect-[4/5] relative overflow-hidden bg-slate-50">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  {prod.badge && (
                    <div className="absolute top-3 left-3 bg-white/95 px-2.5 py-1 rounded-md border border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-[#111111]">
                      {prod.badge}
                    </div>
                  )}
                  <div
                    className="absolute bottom-0 inset-x-0 h-1"
                    style={{ backgroundColor: prod.accentColor }}
                  />
                </div>
                <div className="p-4 flex flex-col flex-grow justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                      {prod.team}
                    </span>
                    <h3 className="font-display font-extrabold text-base sm:text-lg text-[#111111] group-hover:text-[#E10600] transition-colors uppercase italic tracking-tight line-clamp-1 mb-1">
                      {prod.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-extrabold text-[#111111] tabular-nums">
                      ${prod.price.toLocaleString('es-CO')} COP
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600 group-hover:text-[#111111]">
                    <span>Elegir talla</span>
                    <ArrowUpRight className="w-4 h-4 text-[#E10600]" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          4. NUEVA COLECCIÓN — "LA PASIÓN NO SE QUEDA EN LA PISTA."
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-[#111111] text-white border-b border-slate-800 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -bottom-24 right-1/4 w-[480px] h-[300px] rounded-full blur-[130px] opacity-20"
          style={{ backgroundColor: '#E10600' }}
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-2">
                Nueva Colección · 5 Escuderías Seleccionadas
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white italic uppercase tracking-tight leading-none mb-3">
                La pasión no se queda en la pista.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base font-medium max-w-2xl">
                Lleva la estética de Ferrari, Mercedes, McLaren, Red Bull y Cadillac en nuestros nuevos Buzos (Deportivo $84.900 · Burda $99.900) y Polos Polux ($74.900).
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {FIVE_LAUNCH_TEAMS.map((t) => (
                <span
                  key={t.key}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-white"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: t.accentColor }}
                  />
                  {t.name}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {newCollectionHighlights.map((item) => (
              <Link
                key={item.id}
                to={item.route}
                className="group rounded-2xl overflow-hidden bg-white/5 border border-white/15 hover:border-[#E10600] transition-all flex flex-col hover:-translate-y-1"
              >
                <div className="aspect-[3/4] relative overflow-hidden bg-slate-900">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className="absolute bottom-0 inset-x-0 h-1"
                    style={{ backgroundColor: item.accentColor }}
                  />
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      {item.collection === 'buzos' ? 'Buzo Motorsport' : 'Polo Polux'}
                    </span>
                    <h3 className="font-display font-extrabold text-base text-white uppercase italic tracking-tight line-clamp-1 mb-1">
                      {item.name}
                    </h3>
                  </div>
                  <p className="text-xs font-extrabold text-[#E10600] tabular-nums mt-2">
                    {item.collection === 'buzos' ? 'Desde $84.900 COP' : '$74.900 COP'}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/buzos"
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-[#E10600] hover:bg-red-700 text-white font-extrabold text-xs sm:text-sm uppercase italic tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
            >
              Ver todos los Buzos
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/polos"
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-white hover:bg-slate-100 text-[#111111] font-extrabold text-xs sm:text-sm uppercase italic tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
            >
              Ver todas las Polos Polux
              <ArrowRight className="w-4 h-4 text-[#E10600]" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          5. PERSONALIZA TU CAMISETA (CONFIGURADOR + ASESOR IA)
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-slate-50 bg-circuit-grid border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
                Estampado bajo pedido
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#111111] italic uppercase tracking-tight leading-none">
                Personaliza tu camiseta.
              </h2>
            </div>
            <p className="text-slate-600 text-sm sm:text-base font-medium max-w-md">
              Elige tu diseño F1 con nombre y dorsal sin costo adicional, o sube tu propia imagen.
            </p>
          </div>

          <F1QuickConfigurator />

          {/* Asesor Comercial IA Q'Parche */}
          <div id="encuentra-tu-camiseta" className="mt-14 pt-12 border-t border-slate-200 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Asesor Comercial IA
                </p>
                <h3 className="font-display font-extrabold text-2xl sm:text-4xl text-[#111111] italic uppercase tracking-tight leading-none">
                  ¿Dudas entre camiseta, buzo o polo? Pregúntale a la IA.
                </h3>
              </div>
              {onOpenAssistant && (
                <button
                  type="button"
                  onClick={onOpenAssistant}
                  className="sm:hidden min-h-[44px] px-4 py-2.5 rounded-xl bg-[#E10600] hover:bg-red-700 text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Abrir asesor completo
                </button>
              )}
            </div>

            <ShirtAssistant />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          6. EXPERIENCIA Q'PARCHE (BENEFICIOS REALES)
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
              Compromiso Q&apos;Parche
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#111111] italic uppercase tracking-tight">
              Experiencia Q&apos;Parche.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#E10600] mb-4">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-[#111111] uppercase italic mb-2">
                Confección bajo pedido
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Cada prenda se confecciona especialmente para tu talla en 2 a 3 días hábiles para catálogo.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#E10600] mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-[#111111] uppercase italic mb-2">
                Personalización F1
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sublimación full color con tu nombre y dorsal incluidos en todas las camisetas F1.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#E10600] mb-4">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-[#111111] uppercase italic mb-2">
                Reserva 50 / 50
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Anticipo del 50 % por Nequi, Daviplata o Bancolombia y el saldo al recibir tu pedido.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#E10600] mb-4">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-[#111111] uppercase italic mb-2">
                Envíos a toda Colombia
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Gratis en Barranquilla y Soledad; despachos seguros vía Interrapidísimo al resto del país.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          7. COMUNIDAD Q'PARCHE — TESTIMONIOS REALES
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 sm:mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
              Comunidad Q&apos;Parche
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#111111] italic uppercase tracking-tight mb-2">
              La comunidad ya está en pista.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium">
              Así viven nuestros clientes la calidad y acabado de cada prenda.
            </p>
          </div>

          <div
            ref={carouselRef}
            onScroll={handleMobileScroll}
            className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none gap-4 md:grid md:grid-cols-3 md:gap-6 pb-2"
          >
            {customerStories.map((story, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedStoryIdx(idx)}
                className="snap-center shrink-0 w-[85%] sm:w-[65%] md:w-auto rounded-2xl overflow-hidden border border-slate-200 bg-white cursor-pointer hover:border-slate-300 transition-all flex flex-col hover:-translate-y-0.5 shadow-sm hover:shadow-md"
              >
                <div className="aspect-[4/5] relative overflow-hidden bg-slate-100">
                  <img
                    src={story.image}
                    alt={story.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>
                <div className="p-5 flex flex-col justify-between flex-grow border-t border-slate-100">
                  <p className="text-sm text-slate-700 leading-relaxed italic mb-3">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                  <div>
                    <h3 className="font-bold text-sm text-[#111111]">{story.name}</h3>
                    <p className="text-[11px] text-[#E10600] font-bold uppercase tracking-wider">
                      {story.model}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex md:hidden justify-center gap-1.5 mt-4">
            {customerStories.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeStoryMobile === i ? 'w-5 bg-[#E10600]' : 'w-1.5 bg-slate-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          8. PREGUNTAS FRECUENTES (FAQ)
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
              Dudas resueltas
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#111111] italic uppercase tracking-tight">
              Preguntas frecuentes.
            </h2>
          </div>

          <div className="space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-100/70 transition-colors"
                  >
                    <span className="font-bold text-sm sm:text-base text-[#111111]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#E10600] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-200/70 bg-white">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          9. CIERRE COMERCIAL
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-[#111111] text-white relative overflow-hidden">
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[280px] rounded-full blur-[130px] opacity-25"
          style={{ backgroundColor: '#E10600' }}
          aria-hidden="true"
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-2">
            Confección bajo pedido · Garantía de taller
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white italic uppercase tracking-tight mb-3">
            ¿Listo para vestir tu escudería?
          </h2>
          <p className="text-slate-300 text-sm sm:text-base font-medium max-w-lg mx-auto mb-8 inline-flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            Atención directa por WhatsApp para confirmar tu talla y diseño antes de confeccionar.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
            <Link
              to="/camisetas"
              className="w-full sm:w-auto min-h-[52px] px-8 py-3.5 rounded-xl text-sm sm:text-base font-extrabold text-white bg-[#E10600] hover:bg-red-700 transition-all uppercase italic tracking-wider flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(225,6,0,0.32)] hover:-translate-y-0.5"
            >
              Ver Catálogo F1
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[52px] px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-[#111111] bg-white hover:bg-slate-100 transition-all flex items-center justify-center gap-2 tracking-wide"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              Pedir por WhatsApp
            </a>
          </div>
        </div>
      </section>

      <ImageViewer
        src={selectedStoryIdx !== null ? customerStories[selectedStoryIdx].image : ''}
        alt={selectedStoryIdx !== null ? customerStories[selectedStoryIdx].alt : ''}
        isOpen={selectedStoryIdx !== null}
        onClose={() => setSelectedStoryIdx(null)}
        imageLabel={selectedStoryIdx !== null ? customerStories[selectedStoryIdx].name : undefined}
      />
    </div>
  );
};

export default Home;
