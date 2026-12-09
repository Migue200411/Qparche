import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, Sparkles, ChevronRight } from 'lucide-react';
import { WA_NUMBER } from '../data/collectionsData';

interface NavbarProps {
  onOpenAssistant?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onOpenAssistant }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const waMessage = "Hola Q'Parche, quiero hacer un pedido de Motorsport & Sportswear.";
  const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMessage)}`;

  const isActive = (path: string) =>
    location.pathname === path || (path === '/camisetas' && location.pathname === '/f1');

  const navItems = [
    { to: '/camisetas', label: 'Camisetas' },
    { to: '/buzos', label: 'Buzos' },
    { to: '/polos', label: 'Polos' },
    { to: '/personaliza', label: 'Personaliza' },
    { to: '/info', label: 'Info' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_2px_14px_rgba(17,17,17,0.05)]">
      {/* Motorsport top accent bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#E10600] via-[#E10600] to-[#111111]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[72px] gap-3">
          {/* Zone 1: Brand Mark */}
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
              <span className="text-2xl sm:text-[26px] font-display font-extrabold text-[#111111] tracking-tight uppercase italic whitespace-nowrap">
                Q&apos;<span className="text-[#E10600]">Parche</span>
              </span>
              <span className="hidden sm:block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500 whitespace-nowrap">
                Motorsport &amp; Sportswear
              </span>
            </div>
          </Link>

          {/* Zone 2: Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Navegación principal">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold tracking-wide uppercase whitespace-nowrap transition-colors ${
                  isActive(item.to)
                    ? 'text-[#E10600] bg-red-50'
                    : 'text-[#111111] hover:text-[#E10600] hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="group cursor-pointer px-3.5 py-2.5 rounded-xl text-xs font-extrabold tracking-wide uppercase whitespace-nowrap text-white bg-[#111111] hover:bg-[#E10600] hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-[#E10600] group-hover:text-white transition-colors shrink-0" />
                Asesor IA
              </button>
            )}
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#E10600] hover:bg-red-700 text-white px-5 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm uppercase italic tracking-wider whitespace-nowrap transition-all hover:-translate-y-0.5 shadow-[0_4px_14px_rgba(225,6,0,0.24)] inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              Pedir ahora
            </a>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="group cursor-pointer min-h-[44px] px-3 py-2 rounded-xl bg-[#111111] hover:bg-[#E10600] text-white text-xs font-extrabold uppercase tracking-wide whitespace-nowrap inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E10600] group-hover:text-white transition-colors shrink-0" />
                Asesor IA
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#111111] hover:bg-slate-100 border border-slate-200 transition-colors focus:outline-none"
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
        <div className="lg:hidden bg-white border-t border-slate-200 shadow-lg">
          <div className="px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-base font-bold uppercase tracking-wide transition-colors ${
                  isActive(item.to)
                    ? 'bg-red-50 text-[#E10600]'
                    : 'text-[#111111] hover:bg-slate-50'
                }`}
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            ))}

            {onOpenAssistant && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenAssistant();
                }}
                className="cursor-pointer w-full min-h-[48px] px-4 py-3 rounded-xl text-sm font-extrabold text-[#111111] bg-slate-100 hover:bg-red-50 border border-slate-200 transition-colors uppercase tracking-wide inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#E10600]" />
                Asesor Comercial IA
              </button>
            )}

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#E10600] text-white text-sm font-extrabold uppercase italic tracking-wider inline-flex items-center justify-center gap-2 shadow-sm"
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
