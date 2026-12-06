import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, ArrowUpRight, ZoomIn, Sparkles } from 'lucide-react';
import ImageViewer from '../components/ImageViewer';
import ShirtAssistant from '../components/ShirtAssistant';

const waNumber = '573004945790';
const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent("Hola Q'Parche, quiero hacer un pedido de camiseta.")}`;

/* ── Modelos Destacados para el Hero Showcase ── */
const heroShowcaseModels = [
  {
    id: 'cadillac-gold',
    name: 'Cadillac F1 · Gold Edition',
    subtitle: 'Dorsal #11 Checo / Personalizable',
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
    accentColor: '#dc2626',
  },
];

/* ── 4 Productos Destacados para la Grilla ── */
const featuredProducts = [
  {
    id: 'f15',
    name: 'F1 Cadillac Gold',
    team: 'Cadillac Formula 1 Team',
    price: 70000,
    image: '/images/f1/cadillac-gold-frontal.png',
    accentColor: '#D4AF37',
    badge: 'NUEVO DROP',
  },
  {
    id: 'f13',
    name: 'F1 Mercedes Blanca',
    team: 'Mercedes AMG Petronas',
    price: 70000,
    image: '/images/f1/mercedes-blanca-frontal.jpg',
    accentColor: '#00D2BE',
    badge: 'EDICIÓN WHITE',
  },
  {
    id: 'f14',
    name: 'F1 Ferrari HP',
    team: 'Scuderia Ferrari HP',
    price: 70000,
    image: '/images/f1/ferrari-hp-frontal.jpg',
    accentColor: '#dc2626',
    badge: 'NUEVA TEMPORADA',
  },
  {
    id: 'f7',
    name: 'F1 Red Bull Racing',
    team: 'Red Bull Racing',
    price: 70000,
    image: '/images/Red Bull.jpeg',
    accentColor: '#1E3A8A',
    badge: 'MÁS VENDIDA',
  },
];

/* ── Testimonios Reales ── */
const customerStories = [
  {
    image: '/images/social/speed-wash-1.jpg?v=1',
    alt: 'Cliente Speed Wash',
    name: 'Speed Wash',
    model: 'Uniformes de Equipo',
    quote: 'Camisetas personalizadas para todo el equipo listas en pista.',
  },
  {
    image: '/images/social/migue-1.jpg?v=1',
    alt: 'Cliente Migue',
    name: 'Migue N.',
    model: 'Red Bull Racing #1',
    quote: 'La personalización con mi nombre quedó exacta y la tela es muy fresca.',
  },
  {
    image: '/images/social/chat-2.png?v=1',
    alt: 'Cliente María L.',
    name: 'María L.',
    model: 'Red Bull Racing',
    quote: 'Queda súper chévere, los colores y los detalles se ven impecables.',
  },
];

const Home: React.FC = () => {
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
    <div className="min-h-screen flex flex-col font-body bg-[#0c1017] text-white selection:bg-[#E10600] selection:text-white">

      {/* ══════════════════════════════════════════════════════
          SECCIÓN 1 — HERO PRINCIPAL (PUNTO MEDIO: CON VIDA Y PROFUNDIDAD)
      ══════════════════════════════════════════════════════ */}
      <section className="relative pt-8 sm:pt-16 pb-12 sm:pb-20 border-b border-white/[0.08] overflow-hidden bg-gradient-to-b from-[#0e131f] via-[#0c1017] to-[#0c1017]">
        {/* Luces atmosféricas para dar calidez y dinamismo sin saturar */}
        <div
          className="absolute top-0 right-1/4 w-[600px] h-[600px] rounded-full blur-[160px] pointer-events-none transition-all duration-700"
          style={{ backgroundColor: `${activeHero.accentColor}18` }}
        />
        <div
          className="absolute top-1/3 left-0 w-[500px] h-[500px] rounded-full blur-[150px] pointer-events-none opacity-30"
          style={{ backgroundColor: 'rgba(225, 6, 0, 0.12)' }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* Columna Izquierda: Mensaje Comercial y CTAs */}
            <div className="lg:col-span-7 flex flex-col text-left">
              
              {/* Etiqueta pequeña */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-[0.25em] text-[#E10600] bg-[#E10600]/10 border border-[#E10600]/25 mb-4 w-fit">
                <span className="w-2 h-2 rounded-full bg-[#E10600] animate-pulse" />
                COLECCIÓN MOTORSPORT
              </div>

              {/* Título Principal */}
              <h1 className="font-display font-black text-white italic uppercase text-4xl sm:text-6xl xl:text-7xl tracking-tight leading-[0.92] mb-5">
                TU PASIÓN.<br />
                <span className="text-[#E10600] drop-shadow-[0_4px_20px_rgba(225,6,0,0.35)]">
                  TU ESCUDERÍA.
                </span>
              </h1>

              {/* Descripción */}
              <p className="text-slate-300 text-sm sm:text-lg font-medium leading-relaxed max-w-xl mb-4">
                Camisetas inspiradas en Fórmula 1, personalizadas con tu nombre y número.
              </p>

              {/* Precio */}
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Ediciones desde</span>
                <span className="text-xl sm:text-2xl font-black text-white">$70.000 COP</span>
              </div>

              {/* Botones de Acción */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 w-full sm:w-auto">
                <Link
                  to="/f1"
                  className="px-8 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-black text-white bg-[#E10600] hover:bg-red-600 transition-all duration-200 flex items-center justify-center gap-2.5 uppercase italic tracking-wider shadow-[0_4px_20px_rgba(225,6,0,0.35)] hover:-translate-y-0.5 active:translate-y-0"
                >
                  EXPLORAR COLECCIÓN
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-7 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-bold text-slate-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 transition-all duration-200 flex items-center justify-center gap-2 tracking-wide hover:-translate-y-0.5 active:translate-y-0"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  PEDIR POR WHATSAPP
                </a>
              </div>

              {/* Tres Beneficios Pequeños (Diseño sutil, sin tarjetas grandes) */}
              <div className="pt-6 border-t border-white/[0.08] flex flex-wrap gap-x-6 gap-y-2.5 text-xs sm:text-sm text-slate-300 font-medium">
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E10600]" />
                  Personalización incluida
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E10600]" />
                  Entrega gratis en Barranquilla y Soledad
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E10600]" />
                  Reserva con el 50 %
                </span>
              </div>

            </div>

            {/* Columna Derecha: Fotografía Protagónica con Selector de Drops */}
            <div className="lg:col-span-5 flex flex-col items-center mt-4 lg:mt-0">
              <div
                className="w-full max-w-[420px] rounded-3xl overflow-hidden border transition-all duration-500 bg-[#121722] shadow-[0_16px_50px_rgba(0,0,0,0.5)] relative group"
                style={{ borderColor: `${activeHero.accentColor}35` }}
              >
                {/* Imagen del modelo */}
                <div
                  className="aspect-[4/5] overflow-hidden bg-[#0a0d14] relative cursor-pointer"
                  onClick={() => setHeroModalOpen(true)}
                >
                  <img
                    key={activeHero.id}
                    src={activeHero.image}
                    alt={activeHero.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    style={{ filter: 'brightness(1.05) contrast(1.03)' }}
                  />

                  {/* Gradiente inferior */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                  {/* Tag flotante del modelo activo */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <div>
                      <p className="text-white font-black text-sm uppercase italic tracking-tight">{activeHero.name}</p>
                      <p className="text-[11px] text-slate-300 font-medium">{activeHero.subtitle}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-black/60 backdrop-blur-md text-white/80 border border-white/10 group-hover:text-white transition-colors">
                      <ZoomIn className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Selector rápido para interactuar entre los 3 nuevos lanzamientos */}
                <div className="p-3 bg-[#0e121a] border-t border-white/[0.08] flex items-center justify-between gap-1.5">
                  {heroShowcaseModels.map((m, idx) => (
                    <button
                      key={m.id}
                      onClick={() => setActiveHeroModelIdx(idx)}
                      className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
                        activeHeroModelIdx === idx
                          ? 'bg-white/[0.1] text-white border-white/30 shadow-sm'
                          : 'bg-transparent text-slate-400 border-transparent hover:text-white hover:bg-white/[0.04]'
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
          CINTA MARQUEE ANIMADA (Dinamismo y cultura motorsport)
      ══════════════════════════════════════════════════════ */}
      <div className="py-2.5 bg-gradient-to-r from-red-950 via-[#121722] to-red-950 border-y border-[#E10600]/25 overflow-hidden">
        <div className="flex w-max animate-marquee space-x-8 text-[11px] font-black uppercase italic tracking-widest text-slate-200">
          <span>🏁 NUEVOS DROPS DISPONIBLES</span>
          <span className="text-[#E10600]">·</span>
          <span>🏎️ CADILLAC GOLD, MERCEDES WHITE & FERRARI HP</span>
          <span className="text-[#E10600]">·</span>
          <span>⚡ SUBLIMACIÓN FULL HD DE ALTO CONTRASTE</span>
          <span className="text-[#E10600]">·</span>
          <span>✍️ NOMBRE Y NÚMERO INCLUIDOS EN TU CAMISETA</span>
          <span className="text-[#E10600]">·</span>
          <span>📦 ENVÍO GRATIS EN BARRANQUILLA Y SOLEDAD</span>
          <span className="text-[#E10600]">·</span>
          <span>🔒 RESERVA CON EL 50% Y PAGA EL SALDO AL RECIBIR</span>
          <span className="text-[#E10600]">·</span>
          <span>🏁 NUEVOS DROPS DISPONIBLES</span>
          <span className="text-[#E10600]">·</span>
          <span>🏎️ CADILLAC GOLD, MERCEDES WHITE & FERRARI HP</span>
          <span className="text-[#E10600]">·</span>
          <span>⚡ SUBLIMACIÓN FULL HD DE ALTO CONTRASTE</span>
          <span className="text-[#E10600]">·</span>
          <span>✍️ NOMBRE Y NÚMERO INCLUIDOS EN TU CAMISETA</span>
          <span className="text-[#E10600]">·</span>
          <span>📦 ENVÍO GRATIS EN BARRANQUILLA Y SOLEDAD</span>
          <span className="text-[#E10600]">·</span>
          <span>🔒 RESERVA CON EL 50% Y PAGA EL SALDO AL RECIBIR</span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          SECCIÓN 2 — COLECCIÓN DESTACADA (4 MODELOS INSIGNIA)
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 border-b border-white/[0.08] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Encabezado */}
          <div className="text-left mb-10 sm:mb-12">
            <h2 className="font-display font-black text-2xl sm:text-4xl text-white italic uppercase tracking-tight mb-2">
              ELIGE TU ESCUDERÍA.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-medium">
              Encuentra tus colores. Personaliza tu camiseta.
            </p>
          </div>

          {/* Grilla de 4 productos: 4 cols desktop, 2 cols móvil */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((prod) => (
              <Link
                key={prod.id}
                to="/f1"
                className="group rounded-2xl overflow-hidden border border-white/[0.08] bg-[#121722] hover:border-white/30 transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-lg"
              >
                {/* Fotografía del producto */}
                <div className="aspect-[4/5] relative overflow-hidden bg-[#090d14]">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    style={{ filter: 'brightness(1.04) contrast(1.02)' }}
                  />

                  {/* Badge sutil */}
                  <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/10 text-[9px] font-black uppercase tracking-wider text-slate-200">
                    {prod.badge}
                  </div>

                  {/* Línea sutil de acento de escudería */}
                  <div
                    className="absolute bottom-0 left-0 right-0 h-1 transition-all duration-300 group-hover:h-1.5"
                    style={{ backgroundColor: prod.accentColor }}
                  />
                </div>

                {/* Info Card limpia: Solo nombre, precio y enlace */}
                <div className="p-3.5 sm:p-4 flex flex-col flex-grow justify-between border-t border-white/[0.04]">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                      {prod.team}
                    </span>
                    <h3 className="font-black text-xs sm:text-sm text-white group-hover:text-red-400 transition-colors uppercase tracking-tight line-clamp-1 mb-1 italic">
                      {prod.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-black text-slate-200">
                      ${prod.price.toLocaleString()} COP
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-bold text-slate-400 group-hover:text-white transition-colors">
                    <span>Personalizar</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#E10600] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Botón Ver Catálogo Completo */}
          <div className="mt-10 sm:mt-12 text-center">
            <Link
              to="/f1"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl border border-white/20 hover:border-white/40 text-white font-bold text-xs sm:text-sm uppercase tracking-widest hover:bg-white/[0.06] transition-all"
            >
              VER CATÁLOGO COMPLETO (15 MODELOS F1)
              <ArrowRight className="w-4 h-4 text-[#E10600]" />
            </Link>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECCIÓN IA — ENCUENTRA TU CAMISETA CON IA
      ══════════════════════════════════════════════════════ */}
      <section
        id="encuentra-tu-camiseta"
        className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#0b0f17] relative overflow-hidden"
      >
        <div
          className="absolute top-0 right-1/3 w-[480px] h-[360px] rounded-full blur-[140px] pointer-events-none opacity-25"
          style={{ backgroundColor: 'rgba(225, 6, 0, 0.14)' }}
        />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-left mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.22em] text-[#E10600] bg-[#E10600]/10 border border-[#E10600]/25 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              ASISTENTE COMERCIAL
            </div>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-white italic uppercase tracking-tight mb-2">
              ENCUENTRA TU CAMISETA CON IA.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-medium max-w-2xl">
              Cuéntale tus gustos, equipo, talla y presupuesto para recomendarte modelos reales del catálogo y preparar tu mensaje por WhatsApp.
            </p>
          </div>

          <ShirtAssistant />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECCIÓN 3 — PERSONALIZACIÓN Y COMPRA (3 PASOS HORIZONTALES)
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#0e121a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Encabezado */}
          <div className="text-left mb-12">
            <h2 className="font-display font-black text-2xl sm:text-4xl text-white italic uppercase tracking-tight mb-2">
              TU CAMISETA. TU ESTILO.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-medium">
              Personalizarla es muy sencillo.
            </p>
          </div>

          {/* 3 Pasos Horizontales en Desktop, Verticales en Móvil */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            
            {/* Paso 01 */}
            <div className="p-6 rounded-2xl bg-[#121722] border border-white/[0.08] text-left hover:border-white/20 transition-all">
              <span className="font-display font-black text-3xl sm:text-4xl text-[#E10600] italic mb-3 block">
                01
              </span>
              <h3 className="font-black text-base sm:text-lg text-white uppercase italic tracking-tight mb-2">
                ELIGE TU ESCUDERÍA
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
                Explora los modelos disponibles y selecciona tu talla.
              </p>
            </div>

            {/* Paso 02 */}
            <div className="p-6 rounded-2xl bg-[#121722] border border-white/[0.08] text-left hover:border-white/20 transition-all">
              <span className="font-display font-black text-3xl sm:text-4xl text-[#E10600] italic mb-3 block">
                02
              </span>
              <h3 className="font-black text-base sm:text-lg text-white uppercase italic tracking-tight mb-2">
                PERSONALIZA
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
                Añade tu nombre y número favoritos.
              </p>
            </div>

            {/* Paso 03 */}
            <div className="p-6 rounded-2xl bg-[#121722] border border-white/[0.08] text-left hover:border-white/20 transition-all">
              <span className="font-display font-black text-3xl sm:text-4xl text-[#E10600] italic mb-3 block">
                03
              </span>
              <h3 className="font-black text-base sm:text-lg text-white uppercase italic tracking-tight mb-2">
                HAZ TU PEDIDO
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
                Confirma los detalles y reserva tu camiseta.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECCIÓN 4 — EXPERIENCIA Q’PARCHE (TESTIMONIOS REALES)
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Encabezado */}
          <div className="text-left mb-10 sm:mb-12">
            <h2 className="font-display font-black text-2xl sm:text-4xl text-white italic uppercase tracking-tight mb-2">
              LA COMUNIDAD YA ESTÁ EN PISTA.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-medium">
              Así viven nuestros clientes la experiencia Q’Parche.
            </p>
          </div>

          {/* Galería: 3 columnas en Desktop, Carrusel táctil en Móvil */}
          <div
            ref={carouselRef}
            onScroll={handleMobileScroll}
            className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none gap-4 md:grid md:grid-cols-3 md:gap-6 pb-2"
          >
            {customerStories.map((story, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedStoryIdx(idx)}
                className="snap-center shrink-0 w-[85%] sm:w-[65%] md:w-auto rounded-2xl overflow-hidden border border-white/[0.08] bg-[#121722] cursor-pointer hover:border-white/25 transition-all flex flex-col hover:-translate-y-0.5 shadow-lg"
              >
                {/* Fotografía Grande */}
                <div className="aspect-[4/5] relative overflow-hidden bg-[#090d14]">
                  <img
                    src={story.image}
                    alt={story.alt}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    style={{ filter: 'brightness(1.05) contrast(1.02)' }}
                  />
                </div>

                {/* Info Textual Reducida y Concisa */}
                <div className="p-4 sm:p-5 flex flex-col justify-between flex-grow border-t border-white/[0.04]">
                  <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed italic mb-3">
                    "{story.quote}"
                  </p>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-white">{story.name}</h4>
                    <p className="text-[11px] text-[#00D2BE] font-bold uppercase tracking-wider">{story.model}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Indicadores en Móvil */}
          <div className="flex md:hidden justify-center gap-1.5 mt-4">
            {customerStories.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeStoryMobile === i ? 'w-5 bg-[#E10600]' : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECCIÓN 5 — CIERRE COMERCIAL COMPACTO
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-[#0c1017] to-[#111722] relative overflow-hidden">
        {/* Detalle rojo sutil en el fondo */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] rounded-full blur-[140px] pointer-events-none opacity-25"
          style={{ backgroundColor: 'rgba(225, 6, 0, 0.15)' }}
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-display font-black text-2xl sm:text-5xl text-white italic uppercase tracking-tight mb-3">
            ¿LISTO PARA LA PRÓXIMA CARRERA?
          </h2>
          <p className="text-slate-300 text-sm sm:text-base font-medium max-w-lg mx-auto mb-8">
            Lleva los colores de tu escudería y hazla tuya con tu nombre y número.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
            <Link
              to="/f1"
              className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-black text-white bg-[#E10600] hover:bg-red-600 transition-all uppercase italic tracking-wider flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(225,6,0,0.35)] hover:-translate-y-0.5 active:translate-y-0"
            >
              EXPLORAR CAMISETAS
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-bold text-slate-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 transition-all flex items-center justify-center gap-2 tracking-wide hover:-translate-y-0.5 active:translate-y-0"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              HABLAR POR WHATSAPP
            </a>
          </div>
        </div>
      </section>

      {/* Visor Modal de Fotos para Hero y Testimonios */}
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
