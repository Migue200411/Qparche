import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Expand, ArrowUpRight, AlertCircle } from 'lucide-react';
import { Product, ShirtSize, Category } from '../types';
import { buildWhatsappOrderUrl } from '../data/collectionsData';
import { teamColors } from '../f1Data';
import SizeSelector from './SizeSelector';
import ImageViewer from './ImageViewer';
import ProductGallery from './ProductGallery';

interface ProductCardProps {
  product: Product;
  category: Category;
  isF1: boolean;
  teamColor?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, category, isF1, teamColor }) => {
  const [selectedSize, setSelectedSize] = useState<ShirtSize | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIdx, setViewerIdx] = useState(0);
  const gallery = product.gallery;
  const teamName = teamColors[product.id]?.name || product.name.replace(/^F1\s+/i, '').trim();

  const openViewer = (src: string) => {
    if (gallery) {
      const idx = gallery.findIndex((g) => g.src === src);
      setViewerIdx(idx >= 0 ? idx : 0);
    }
    setViewerOpen(true);
  };

  const viewerSrc = gallery ? gallery[viewerIdx]?.src ?? product.image : product.image;
  const viewerLabel = gallery ? gallery[viewerIdx]?.label : undefined;
  const viewerPrev = gallery && viewerIdx > 0 ? () => setViewerIdx(viewerIdx - 1) : undefined;
  const viewerNext = gallery && viewerIdx < gallery.length - 1 ? () => setViewerIdx(viewerIdx + 1) : undefined;

  const handleOrder = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }

    const url = buildWhatsappOrderUrl({
      productName: product.name.trim(),
      team: isF1 ? teamName : category.charAt(0).toUpperCase() + category.slice(1),
      garmentType: isF1 ? 'Camiseta F1' : 'Camiseta Deportiva',
      size: selectedSize,
      priceCop: product.price,
    });

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <article className="bg-white rounded-2xl overflow-hidden transition-all duration-300 border border-slate-200/90 shadow-[0_6px_20px_rgba(17,17,17,0.05)] hover:shadow-[0_18px_40px_rgba(17,17,17,0.10)] hover:border-slate-300 flex flex-col h-full group hover:-translate-y-1">
      {/* Studio Image / Gallery */}
      {product.gallery ? (
        <ProductGallery
          images={product.gallery}
          alt={product.name}
          price={product.price}
          teamColor={isF1 ? teamColor : undefined}
          onExpand={openViewer}
        />
      ) : (
        <div
          className="aspect-[4/5] w-full overflow-hidden bg-slate-50 relative cursor-pointer"
          onClick={() => openViewer(product.image)}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-[#111111]/0 group-hover:bg-[#111111]/5 transition-colors duration-300 flex items-center justify-center">
            <div className="w-10 h-10 bg-white/95 backdrop-blur-sm rounded-full flex items-center justify-center text-[#111111] opacity-0 group-hover:opacity-100 transition-all shadow-md scale-90 group-hover:scale-100 border border-slate-200">
              <Expand className="w-4 h-4" />
            </div>
          </div>
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-[#111111] border border-slate-200/80 font-extrabold px-3 py-1 rounded-lg text-xs shadow-sm tabular-nums">
            ${product.price.toLocaleString('es-CO')} COP
          </div>
          {isF1 && teamColor && (
            <div className="absolute bottom-0 left-0 right-0 h-1" style={{ backgroundColor: teamColor }} />
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      <ImageViewer
        src={viewerSrc}
        alt={product.name}
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        onPrev={viewerPrev}
        onNext={viewerNext}
        imageLabel={viewerLabel}
        imageIndex={gallery ? viewerIdx : undefined}
        imageCount={gallery ? gallery.length : undefined}
      />

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <Link
            to={`/producto/${product.id}`}
            className="text-lg font-display font-extrabold text-[#111111] hover:text-[#E10600] uppercase italic tracking-tight leading-tight transition-colors"
          >
            {product.name}
          </Link>
          {isF1 && teamColor && (
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ring-1 ring-slate-200"
              style={{ backgroundColor: teamColor }}
              aria-hidden="true"
            />
          )}
        </div>

        <p className="text-slate-600 text-xs mb-3 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="flex items-center justify-between gap-2 mb-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Nombre y dorsal incluidos
          </p>
          <Link
            to={`/producto/${product.id}`}
            className="text-[11px] font-extrabold uppercase tracking-wider text-[#E10600] hover:underline inline-flex items-center gap-0.5 shrink-0"
          >
            Ver detalle
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="mt-auto space-y-3.5">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-2 uppercase tracking-[0.16em]">
              Selecciona tu talla *
            </label>
            <SizeSelector
              selectedSize={selectedSize}
              onSizeChange={(s) => {
                setSelectedSize(s);
                setSizeError(false);
              }}
              compact
            />
            {sizeError && (
              <p className="mt-2 text-[11px] font-bold text-[#E10600] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                Elige una talla (S–XXL) antes de pedir.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleOrder}
            className="w-full min-h-[52px] bg-[#E10600] hover:bg-red-700 text-white font-extrabold rounded-xl flex flex-col items-center justify-center transition-all hover:-translate-y-0.5 shadow-[0_6px_18px_rgba(225,6,0,0.20)] active:scale-[0.98] px-4 py-2"
          >
            <span className="flex items-center gap-2 uppercase italic text-sm tracking-wide">
              <MessageCircle className="w-4 h-4 shrink-0" />
              Pedir por WhatsApp
            </span>
            <span className="text-[10px] text-white/90 font-semibold tracking-wider">
              Reserva 50% · Nombre y dorsal opcional
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
