import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, Sparkles, ChevronRight } from 'lucide-react';

interface NavbarProps {
  onOpenAssistant?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onOpenAssistant }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const waNumber = '573004945790';
  const waMessage = "Hola Q'Parche, quiero pedir una camiseta.";
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
      {/* Subtle motorsport top accent line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#E10600] via-[#E10600] to-slate-200" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[72px] gap-4">
          {/* Zone 1: Official Q'Parche Brand Mark */}
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden ring-1 ring-slate-200 shadow-sm bg-white shrink-0 transition-transform duration-200 group-hover:scale-105">
              <img
                src="/assets/aistudio/image_83ebc3f2.png"
                alt="Q'Parche Logo"
                className="w-full h-full object-cover scale-[1.08]"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-2xl sm:text-[26px] font-display font-extrabold text-slate-900 tracking-tight uppercase italic whitespace-nowrap">
                Q&apos;<span className="text-[#E10600]">Parche</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 whitespace-nowrap">
                Motorsport Apparel
              </span>
            </div>
          </Link>

          {/* Zone 2: Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2" aria-label="Navegación principal">
            <Link
              to="/f1"
              className={`px-3.5 py-2 rounded-lg text-sm font-bold tracking-wide uppercase whitespace-nowrap transition-colors ${
                isActive('/f1')
                  ? 'text-[#E10600] bg-red-50'
                  : 'text-slate-700 hover:text-[#E10600] hover:bg-slate-50'
              }`}
            >
              Fórmula 1
            </Link>
            <Link
              to="/crear"
              className={`px-3.5 py-2 rounded-lg text-sm font-bold tracking-wide uppercase whitespace-nowrap transition-colors ${
                isActive('/crear')
                  ? 'text-[#E10600] bg-red-50'
                  : 'text-slate-700 hover:text-[#E10600] hover:bg-slate-50'
              }`}
            >
              Sube tu Diseño
            </Link>
            <Link
              to="/info"
              className={`px-3.5 py-2 rounded-lg text-sm font-bold tracking-wide uppercase whitespace-nowrap transition-colors ${
                isActive('/info')
                  ? 'text-[#E10600] bg-red-50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Envíos y Pagos
            </Link>
            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="ml-1 px-3.5 py-2 rounded-lg text-sm font-bold tracking-wide uppercase whitespace-nowrap text-white bg-slate-900 hover:bg-[#E10600] border border-slate-900 hover:border-[#E10600] transition-colors inline-flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-[#E10600] shrink-0 group-hover:text-white" />
                Asesor IA
              </button>
            )}
          </nav>

          {/* Zone 3: Desktop Primary CTA */}
          <div className="hidden md:flex items-center shrink-0">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#E10600] hover:bg-red-700 text-white px-5 lg:px-6 py-2.5 rounded-xl font-bold text-sm uppercase tracking-wider whitespace-nowrap transition-all hover:-translate-y-0.5 shadow-[0_4px_14px_rgba(225,6,0,0.24)] inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              Pedir ahora
            </a>
          </div>

          {/* Mobile Controls: Prominent AI Assistant Trigger + Menu Button */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-[#E10600] text-white text-xs font-extrabold uppercase tracking-wide whitespace-nowrap inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E10600] shrink-0" />
                Asesor IA
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors focus:outline-none"
              aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 shadow-lg">
          <div className="px-4 py-4 space-y-2">
            <Link
              to="/f1"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-base font-bold uppercase tracking-wide transition-colors ${
                isActive('/f1')
                  ? 'bg-red-50 text-[#E10600]'
                  : 'text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span>Catálogo Fórmula 1</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              to="/crear"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-base font-bold uppercase tracking-wide transition-colors ${
                isActive('/crear')
                  ? 'bg-red-50 text-[#E10600]'
                  : 'text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span>Sube tu Diseño</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              to="/info"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-base font-bold uppercase tracking-wide transition-colors ${
                isActive('/info')
                  ? 'bg-red-50 text-[#E10600]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>Envíos y Pagos</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>

            {onOpenAssistant && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenAssistant();
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl text-sm font-extrabold text-slate-900 bg-slate-100 hover:bg-red-50 border border-slate-200 transition-colors uppercase tracking-wide inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#E10600]" />
                Encuentra tu camiseta con IA
              </button>
            )}

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#E10600] text-white text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              Pedir por WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
