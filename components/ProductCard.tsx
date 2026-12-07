import React, { useState } from 'react';
import { MessageCircle, Expand } from 'lucide-react';
import { Product, ShirtSize, Category } from '../types';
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
  const [selectedSize, setSelectedSize] = useState<ShirtSize>(ShirtSize.M);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIdx, setViewerIdx] = useState(0);
  const waNumber = '573004945790';
  const gallery = product.gallery;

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
    const collectionName = isF1
      ? 'Fórmula 1'
      : category.charAt(0).toUpperCase() + category.slice(1);
    const base = `Hola Q'Parche, quiero hacer un pedido:

Producto: ${product.name}
Colección: ${collectionName}
Talla: ${selectedSize}
Precio: $${product.price.toLocaleString('es-CO')} COP`;
    const message = isF1
      ? `${base}

Personalización (nombre y número): (completar)
Pago: 50% anticipo · 50% contra entrega`
      : base;

    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <article className="bg-white rounded-2xl overflow-hidden transition-all duration-300 border border-slate-200/90 shadow-[0_6px_20px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.10)] hover:border-slate-300 flex flex-col h-full group hover:-translate-y-1">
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
          <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/5 transition-colors duration-300 flex items-center justify-center">
            <div className="w-10 h-10 bg-white/95 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-900 opacity-0 group-hover:opacity-100 transition-all shadow-md scale-90 group-hover:scale-100 border border-slate-200">
              <Expand className="w-4 h-4" />
            </div>
          </div>
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-slate-900 border border-slate-200/80 font-extrabold px-3 py-1 rounded-lg text-xs shadow-sm tabular-nums">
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
          <h3 className="text-lg font-display font-extrabold text-slate-900 uppercase italic tracking-tight leading-tight">
            {product.name}
          </h3>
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

        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-4">
          {isF1
            ? 'Nombre y número incluidos · Pago 50/50'
            : 'Envío gratis BQ · Precio final'}
        </p>

        <div className="mt-auto space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-[0.16em]">
              Selecciona tu talla
            </label>
            <SizeSelector
              selectedSize={selectedSize}
              onSizeChange={setSelectedSize}
              compact
            />
          </div>

          <button
            type="button"
            onClick={handleOrder}
            className="w-full min-h-[52px] bg-[#E10600] hover:bg-red-700 text-white font-extrabold rounded-xl flex flex-col items-center justify-center transition-all hover:-translate-y-0.5 shadow-[0_6px_18px_rgba(225,6,0,0.20)] active:scale-[0.98] px-4 py-2"
          >
            <span className="flex items-center gap-2 uppercase italic text-sm tracking-wide">
              <MessageCircle className="w-4 h-4 shrink-0" />
              Personalizar y Pedir
            </span>
            <span className="text-[10px] text-white/85 font-semibold tracking-wider">
              {isF1 ? 'Reserva con el 50% por WhatsApp' : 'Pedir en Barranquilla'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
