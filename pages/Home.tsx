import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, ArrowUpRight, ZoomIn, Sparkles, SlidersHorizontal } from 'lucide-react';
import ImageViewer from '../components/ImageViewer';
import ShirtAssistant from '../components/ShirtAssistant';

interface HomeProps {
  onOpenAssistant?: () => void;
}

const waNumber = '573004945790';
const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent("Hola Q'Parche, quiero hacer un pedido de camiseta.")}`;

const heroShowcaseModels = [
  {
    id: 'cadillac-gold',
    name: 'Cadillac F1 · Gold Edition',
    subtitle: 'Dorsal #11 Checo o personalizable',
    image: '/images/f1/cadillac-gold-frontal.png',
    accentColor: '#D4AF37',
  },
  {
    id: 'mercedes-blanca',
    name: 'Mercedes AMG · White Edition',
    subtitle: 'Edición Especial Blanca',
    image: '/images/f1/mercedes-blanca-frontal.jpg',
    accentColor: '#00D2BE',
  },
  {
    id: 'ferrari-hp',
    name: 'Scuderia Ferrari · HP Red & White',
    subtitle: 'Nueva Edición 2026',
    image: '/images/f1/ferrari-hp-frontal.jpg',
    accentColor: '#E10600',
  },
];

const featuredProducts = [
  {
    id: 'f15',
    name: 'F1 Cadillac Gold',
    team: 'Cadillac Formula 1',
    price: 70000,
    image: '/images/f1/cadillac-gold-frontal.png',
    accentColor: '#D4AF37',
    tag: 'Nuevo Drop',
  },
  {
    id: 'f13',
    name: 'F1 Mercedes Blanca',
    team: 'Mercedes AMG',
    price: 70000,
    image: '/images/f1/mercedes-blanca-frontal.jpg',
    accentColor: '#00D2BE',
    tag: 'Edición White',
  },
  {
    id: 'f14',
    name: 'F1 Ferrari HP',
    team: 'Scuderia Ferrari HP',
    price: 70000,
    image: '/images/f1/ferrari-hp-frontal.jpg',
    accentColor: '#E10600',
    tag: 'Temporada 2026',
  },
  {
    id: 'f7',
    name: 'F1 Red Bull Racing',
    team: 'Red Bull Racing',
    price: 70000,
    image: '/images/Red Bull.jpeg',
    accentColor: '#1E3A8A',
    tag: 'Más Vendida',
  },
];

const customerStories = [
  {
    image: '/images/social/speed-wash-1.jpg?v=1',
    alt: 'Cliente Speed Wash con camisetas personalizadas',
    name: 'Speed Wash',
    model: 'Uniformes de Equipo',
    quote: 'Camisetas personalizadas para todo el equipo listas en pista.',
  },
  {
    image: '/images/social/migue-1.jpg?v=1',
    alt: 'Cliente Migue con camiseta Red Bull Racing',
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

const Home: React.FC<HomeProps> = ({ onOpenAssistant }) => {
  const [activeHeroModelIdx, setActiveHeroModelIdx] = useState(0);
  const [heroModalOpen, setHeroModalOpen] = useState(false);

  const [selectedStoryIdx, setSelectedStoryIdx] = useState<number | null>(null);
  const [activeStoryMobile, setActiveStoryMobile] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const activeHero = heroShowcaseModels[activeHeroModelIdx];

  const handleMobileScroll = () => {
    if (carouselRef.current) {
      const scrollPos = carouselRef.current.scrollLeft;
      const cardWidth = carouselRef.current.offsetWidth * 0.85;
      const idx = Math.round(scrollPos / cardWidth);
      setActiveStoryMobile(Math.min(idx, customerStories.length - 1));
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-body bg-white text-slate-900">
      {/* ══════════════════════════════════════════════════════
          HERO PRINCIPAL — ESTÉTICA CLARA, METÁLICA Y DINÁMICA
      ══════════════════════════════════════════════════════ */}
      <section className="relative pt-8 sm:pt-14 pb-12 sm:pb-20 border-b border-slate-200 overflow-hidden bg-gradient-to-br from-white via-rose-50/45 to-slate-100 bg-circuit-grid">
        {/* Difuminado motorsport sutil en rojo y color del drop activo */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-[120px] opacity-20"
          style={{ backgroundColor: '#E10600' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-1/4 right-0 w-[460px] h-[460px] rounded-full blur-[130px] opacity-15 transition-colors duration-500"
          style={{ backgroundColor: activeHero.accentColor }}
          aria-hidden="true"
        />

        {/* Subtle motorsport apex & telemetry track SVG curves */}
        <svg
          className="pointer-events-none absolute -right-16 top-0 h-full w-[580px] text-slate-300/75 hidden lg:block"
          viewBox="0 0 580 720"
          fill="none"
          aria-hidden="true"
        >
          <path d="M540 -20 C360 120, 440 310, 220 440 C90 518, 60 640, 40 740" stroke="currentColor" strokeWidth="1.5" strokeDasharray="8 8" />
          <path d="M590 40 C410 175, 490 365, 270 495 C140 573, 110 695, 90 795" stroke="#E10600" strokeOpacity="0.28" strokeWidth="2.5" />
          <path d="M620 110 C455 245, 520 415, 315 545" stroke="#E10600" strokeOpacity="0.14" strokeWidth="1.5" />
        </svg>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Columna Izquierda: Propuesta comercial y CTAs */}
            <div className="lg:col-span-7 flex flex-col text-left">
              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-3">
                Colección Motorsport · Confección en Barranquilla
              </p>

              <h1 className="font-display font-extrabold text-slate-900 italic uppercase text-5xl sm:text-6xl xl:text-[80px] tracking-tight leading-[0.9] mb-5">
                Tu pasión.
                <br />
                <span className="text-[#E10600]">Tu escudería.</span>
              </h1>

              <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed max-w-xl mb-5">
                Camisetas de automovilismo de alto contraste en sublimación full color, personalizadas con tu nombre y número favoritos.
              </p>

              <div className="flex items-baseline gap-2.5 mb-7">
                <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">
                  Ediciones desde
                </span>
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                  $70.000 COP
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 w-full sm:w-auto">
                <Link
                  to="/f1"
                  className="min-h-[52px] px-7 py-3.5 rounded-xl text-sm sm:text-base font-extrabold text-white bg-[#E10600] hover:bg-red-700 transition-all duration-200 flex items-center justify-center gap-2.5 uppercase italic tracking-wider shadow-[0_8px_22px_rgba(225,6,0,0.24)] hover:-translate-y-0.5"
                >
                  Explorar Colección
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[52px] px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 transition-all duration-200 flex items-center justify-center gap-2 tracking-wide shadow-sm hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  Pedir por WhatsApp
                </a>
              </div>

              {/* Unboxed value line */}
              <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600 font-semibold">
                <span>Personalización incluida</span>
                <span className="text-slate-300" aria-hidden="true">/</span>
                <span>Envío gratis Barranquilla y Soledad</span>
                <span className="text-slate-300" aria-hidden="true">/</span>
                <span>Reserva con el 50 %</span>
              </div>
            </div>

            {/* Columna Derecha: Studio Showcase */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-[430px] rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.10)] relative group">
                <div
                  className="h-1.5 w-full transition-colors duration-300"
                  style={{ backgroundColor: activeHero.accentColor }}
                />

                <div
                  className="aspect-[4/5] overflow-hidden bg-slate-50 relative cursor-pointer"
                  onClick={() => setHeroModalOpen(true)}
                >
                  <img
                    key={activeHero.id}
                    src={activeHero.image}
                    alt={activeHero.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 animate-gallery-fade"
                  />

                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent flex items-end justify-between gap-3">
                    <div>
                      <p className="text-white font-display font-extrabold text-xl uppercase italic tracking-tight leading-none mb-1">
                        {activeHero.name}
                      </p>
                      <p className="text-xs text-slate-200 font-medium">
                        {activeHero.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setHeroModalOpen(true);
                      }}
                      aria-label={`Ampliar foto de ${activeHero.name}`}
                      className="w-10 h-10 rounded-xl bg-white/95 text-slate-900 shadow-md flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Selector rápido de drops */}
                <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center gap-1.5">
                  {heroShowcaseModels.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveHeroModelIdx(idx)}
                      className={`flex-1 min-h-[40px] py-2 px-2 rounded-xl text-[11px] font-bold uppercase tracking-wide whitespace-nowrap transition-all ${
                        activeHeroModelIdx === idx
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80'
                      }`}
                    >
                      {idx === 0 ? 'Cadillac Gold' : idx === 1 ? 'Mercedes White' : 'Ferrari HP'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          CINTA MARQUEE METÁLICA
      ══════════════════════════════════════════════════════ */}
      <div className="py-2.5 bg-slate-100 border-b border-slate-200 overflow-hidden">
        <div className="flex w-max animate-marquee space-x-8 text-[11px] font-extrabold uppercase italic tracking-widest text-slate-700">
          <span>Nuevos drops disponibles</span>
          <span className="text-[#E10600]">/</span>
          <span>Cadillac Gold, Mercedes White &amp; Ferrari HP</span>
          <span className="text-[#E10600]">/</span>
          <span>Sublimación full HD de alto contraste</span>
          <span className="text-[#E10600]">/</span>
          <span>Nombre y número incluidos en tu camiseta</span>
          <span className="text-[#E10600]">/</span>
          <span>Envío gratis en Barranquilla y Soledad</span>
          <span className="text-[#E10600]">/</span>
          <span>Reserva con el 50 % y paga el saldo al recibir</span>
          <span className="text-[#E10600]">/</span>
          <span>Nuevos drops disponibles</span>
          <span className="text-[#E10600]">/</span>
          <span>Cadillac Gold, Mercedes White &amp; Ferrari HP</span>
          <span className="text-[#E10600]">/</span>
          <span>Sublimación full HD de alto contraste</span>
          <span className="text-[#E10600]">/</span>
          <span>Nombre y número incluidos en tu camiseta</span>
          <span className="text-[#E10600]">/</span>
          <span>Envío gratis en Barranquilla y Soledad</span>
          <span className="text-[#E10600]">/</span>
          <span>Reserva con el 50 % y paga el saldo al recibir</span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          COLECCIÓN DESTACADA (4 MODELOS INSIGNIA)
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-slate-50/80 via-white to-rose-50/35 bg-speed-lines border-b border-slate-200 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -bottom-24 left-1/4 w-[480px] h-[260px] rounded-full blur-[120px] opacity-10"
          style={{ backgroundColor: '#E10600' }}
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
                Parrilla destacada
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-slate-900 italic uppercase tracking-tight leading-none">
                Elige tu escudería.
              </h2>
            </div>
            <p className="text-slate-600 text-sm sm:text-base font-medium max-w-md">
              Encuentra tus colores y personaliza cada camiseta con nombre y dorsal incluidos.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((prod) => (
              <Link
                key={prod.id}
                to="/f1"
                className="group rounded-2xl overflow-hidden border border-slate-200 bg-white hover:border-slate-300 transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-[0_6px_20px_rgba(15,23,42,0.05)] hover:shadow-[0_16px_36px_rgba(15,23,42,0.10)]"
              >
                <div className="aspect-[4/5] relative overflow-hidden bg-slate-50">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-md border border-slate-200/80 text-[10px] font-extrabold uppercase tracking-wider text-slate-900 shadow-sm">
                    {prod.tag}
                  </div>

                  <div
                    className="absolute bottom-0 left-0 right-0 h-1 transition-all duration-300 group-hover:h-1.5"
                    style={{ backgroundColor: prod.accentColor }}
                  />
                </div>

                <div className="p-4 flex flex-col flex-grow justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                      {prod.team}
                    </span>
                    <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900 group-hover:text-[#E10600] transition-colors uppercase tracking-tight line-clamp-1 mb-1 italic">
                      {prod.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums">
                      ${prod.price.toLocaleString('es-CO')} COP
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors">
                    <span>Personalizar</span>
                    <ArrowUpRight className="w-4 h-4 text-[#E10600] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/f1"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-[#E10600] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-colors shadow-sm"
            >
              Ver Catálogo Completo (15 Modelos)
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/crear"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#E10600]" />
              Subir mi propio diseño
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECCIÓN IA — ENCUENTRA TU CAMISETA CON IA
      ══════════════════════════════════════════════════════ */}
      <section
        id="encuentra-tu-camiseta"
        className="py-16 sm:py-20 border-b border-slate-200 bg-gradient-to-br from-slate-100 via-rose-50/45 to-slate-100 bg-circuit-grid relative overflow-hidden"
      >
        <div
          className="pointer-events-none absolute top-0 right-1/4 w-[460px] h-[360px] rounded-full blur-[130px] opacity-15"
          style={{ backgroundColor: '#E10600' }}
          aria-hidden="true"
        />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Asesor Comercial IA
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-slate-900 italic uppercase tracking-tight leading-none mb-2">
                Encuentra tu camiseta con IA.
              </h2>
              <p className="text-slate-600 text-sm sm:text-base font-medium max-w-2xl">
                Cuéntale tus gustos, escudería, talla y presupuesto para recibir recomendaciones reales del catálogo y preparar tu solicitud por WhatsApp.
              </p>
            </div>
            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="sm:hidden min-h-[44px] px-4 py-2.5 rounded-xl bg-[#E10600] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                Abrir en pantalla completa
              </button>
            )}
          </div>

          <ShirtAssistant />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          PERSONALIZACIÓN Y COMPRA — 3 PASOS CLAROS
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
              Proceso rápido
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-slate-900 italic uppercase tracking-tight mb-2">
              Tu camiseta. Tu estilo.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium">
              De la parrilla a tus manos en tres pasos sencillos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="p-7 rounded-2xl bg-slate-50 border border-slate-200 text-left hover:border-slate-300 transition-colors">
              <span className="font-display font-extrabold text-4xl sm:text-5xl text-[#E10600] italic mb-3 block tabular-nums">
                01
              </span>
              <h3 className="font-display font-extrabold text-xl text-slate-900 uppercase italic tracking-tight mb-2">
                Elige tu escudería
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Explora los modelos inspirados en Fórmula 1 o sube tu propia imagen y selecciona tu talla.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-slate-50 border border-slate-200 text-left hover:border-slate-300 transition-colors">
              <span className="font-display font-extrabold text-4xl sm:text-5xl text-[#E10600] italic mb-3 block tabular-nums">
                02
              </span>
              <h3 className="font-display font-extrabold text-xl text-slate-900 uppercase italic tracking-tight mb-2">
                Personaliza sin costo extra
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Añade tu nombre y número en tipografía motorsport con sublimación full HD que no se cuartea.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-slate-50 border border-slate-200 text-left hover:border-slate-300 transition-colors">
              <span className="font-display font-extrabold text-4xl sm:text-5xl text-[#E10600] italic mb-3 block tabular-nums">
                03
              </span>
              <h3 className="font-display font-extrabold text-xl text-slate-900 uppercase italic tracking-tight mb-2">
                Reserva con el 50 %
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Confirma tu pedido por WhatsApp, iniciamos confección en 2 a 3 días y pagas el saldo al recibir.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          COMUNIDAD EN PISTA — TESTIMONIOS REALES
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left mb-10 sm:mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E10600] mb-1.5">
              Comunidad Q&apos;Parche
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-slate-900 italic uppercase tracking-tight mb-2">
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
                    <h4 className="font-bold text-sm text-slate-900">{story.name}</h4>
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
          CIERRE COMERCIAL
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-rose-50/60 via-white to-slate-100 bg-speed-lines relative overflow-hidden">
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[280px] rounded-full blur-[130px] opacity-15"
          style={{ backgroundColor: '#E10600' }}
          aria-hidden="true"
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-2">
            Hecha a tu medida
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-slate-900 italic uppercase tracking-tight mb-3">
            ¿Listo para la próxima carrera?
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-medium max-w-lg mx-auto mb-8">
            Lleva los colores de tu escudería favorita y hazla tuya con tu nombre y número.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
            <Link
              to="/f1"
              className="w-full sm:w-auto min-h-[52px] px-8 py-3.5 rounded-xl text-sm sm:text-base font-extrabold text-white bg-[#E10600] hover:bg-red-700 transition-all uppercase italic tracking-wider flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(225,6,0,0.22)] hover:-translate-y-0.5"
            >
              Explorar Camisetas
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[52px] px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-300 transition-all flex items-center justify-center gap-2 tracking-wide"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              Hablar por WhatsApp
            </a>
          </div>
        </div>
      </section>

      <ImageViewer
        src={activeHero.image}
        alt={activeHero.name}
        isOpen={heroModalOpen}
        onClose={() => setHeroModalOpen(false)}
        imageLabel={activeHero.name}
      />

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
