import React, { useState, useRef, useCallback } from 'react';
import { Expand } from 'lucide-react';
import { GalleryImage } from '../types';

interface ProductGalleryProps {
  images: GalleryImage[];
  alt: string;
  price: number;
  teamColor?: string;
  onExpand: (src: string) => void;
}

const ProductGallery: React.FC<ProductGalleryProps> = ({
  images,
  alt,
  price,
  teamColor,
  onExpand,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !el.offsetWidth) return;
    const idx = Math.round(el.scrollLeft / el.offsetWidth);
    if (idx !== activeIdx) setActiveIdx(idx);
  }, [activeIdx]);

  const goTo = useCallback((idx: number) => {
    setActiveIdx(idx);
    scrollRef.current?.scrollTo({
      left: idx * (scrollRef.current.offsetWidth || 0),
      behavior: 'smooth',
    });
  }, []);

  const handleImgError = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const last = images[images.length - 1]?.src;
      if (last && e.currentTarget.src !== last) {
        e.currentTarget.src = last;
      }
    },
    [images]
  );

  const active = images[activeIdx] ?? images[0];

  return (
    <>
      {/* Mobile: horizontal scroll-snap carousel */}
      <div className="md:hidden relative bg-slate-50">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none aspect-[4/5]"
          style={{ WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
        >
          {images.map((img, i) => (
            <div
              key={i}
              className="snap-start shrink-0 w-full h-full overflow-hidden cursor-pointer"
              onClick={() => onExpand(img.src)}
            >
              <img
                src={img.src}
                alt={`${alt} — ${img.label}`}
                onError={handleImgError}
                loading={i === 0 ? 'eager' : 'lazy'}
                className="w-full h-full object-cover"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Price tag */}
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-slate-900 border border-slate-200/80 font-extrabold px-3 py-1 rounded-lg text-xs shadow-sm pointer-events-none tabular-nums">
          ${price.toLocaleString('es-CO')} COP
        </div>

        {/* Dot indicators */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 bg-white/85 backdrop-blur-sm px-2.5 py-1.5 rounded-full border border-slate-200/70 shadow-sm">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={img.label}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === activeIdx ? 'w-5 bg-[#E10600]' : 'w-1.5 bg-slate-400/70'
                }`}
              />
            ))}
          </div>
        )}

        {teamColor && (
          <div className="absolute bottom-0 left-0 right-0 h-1" style={{ backgroundColor: teamColor }} />
        )}
      </div>

      {/* Desktop: main studio image + clean thumbnail switcher */}
      <div className="hidden md:block bg-slate-50">
        <div
          className="aspect-[4/5] overflow-hidden relative cursor-pointer group"
          onClick={() => onExpand(active.src)}
        >
          <img
            key={activeIdx}
            src={active.src}
            alt={`${alt} — ${active.label}`}
            onError={handleImgError}
            loading="lazy"
            className="w-full h-full object-cover animate-gallery-fade transition-transform duration-500 group-hover:scale-[1.03]"
            draggable={false}
          />

          <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/5 transition-colors flex items-center justify-center">
            <div className="w-10 h-10 bg-white/95 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-900 opacity-0 group-hover:opacity-100 transition-all shadow-md border border-slate-200 scale-90 group-hover:scale-100">
              <Expand className="w-4 h-4" />
            </div>
          </div>

          <div className="absolute bottom-4 left-3 bg-white/95 backdrop-blur-sm text-slate-800 border border-slate-200/80 text-[10px] font-bold px-2.5 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-sm">
            {active.label}
          </div>

          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-slate-900 border border-slate-200/80 font-extrabold px-3 py-1 rounded-lg text-xs shadow-sm pointer-events-none tabular-nums">
            ${price.toLocaleString('es-CO')} COP
          </div>

          {teamColor && (
            <div className="absolute bottom-0 left-0 right-0 h-1 transition-all duration-300" style={{ backgroundColor: teamColor }} />
          )}
        </div>

        {images.length > 1 && (
          <div className="flex gap-2 px-3 py-2.5 bg-white border-t border-slate-100">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveIdx(i)}
                title={img.label}
                aria-label={`Ver ${img.label}`}
                className={`flex-1 aspect-[3/4] overflow-hidden rounded-lg border-2 transition-all duration-200 bg-slate-50 focus:outline-none ${
                  i === activeIdx
                    ? 'opacity-100 shadow-sm border-[#E10600]'
                    : 'border-slate-200 opacity-65 hover:opacity-100 hover:border-slate-300'
                }`}
              >
                <img
                  src={img.src}
                  alt={img.label}
                  onError={handleImgError}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default ProductGallery;
