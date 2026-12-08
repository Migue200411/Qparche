import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ArrowUpRight, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { ShirtSize, StoreProduct } from '../types';
import { buildWhatsappOrderUrl } from '../data/collectionsData';
import SizeSelector from './SizeSelector';
import ProductGallery from './ProductGallery';
import ImageViewer from './ImageViewer';

interface GarmentProductCardProps {
  product: StoreProduct;
}

const GarmentProductCard: React.FC<GarmentProductCardProps> = ({ product }) => {
  const hasModalities = Boolean(product.options && product.options.length > 0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<ShirtSize | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIdx, setViewerIdx] = useState(0);

  const selectedOption = hasModalities
    ? product.options!.find((o) => o.id === selectedOptionId) || null
    : null;

  const displayPrice = selectedOption ? selectedOption.price : product.price;

  const openViewer = (src: string) => {
    const idx = product.gallery.findIndex((g) => g.src === src);
    setViewerIdx(idx >= 0 ? idx : 0);
    setViewerOpen(true);
  };

  const handleOrder = () => {
    if (hasModalities && !selectedOption) {
      setValidationError('Selecciona el tipo de buzo (Deportivo o Burda) antes de pedir.');
      return;
    }
    if (!selectedSize) {
      setValidationError('Selecciona una talla (S–XXL) antes de continuar.');
      return;
    }

    setValidationError(null);
    const url = buildWhatsappOrderUrl({
      productName: product.name,
      team: product.team,
      garmentType: selectedOption ? selectedOption.garmentTypeName : product.garmentTypeLabel,
      size: selectedSize,
      priceCop: displayPrice,
    });

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const viewerSrc = product.gallery[viewerIdx]?.src ?? product.image;
  const viewerLabel = product.gallery[viewerIdx]?.label;

  return (
    <article className="bg-white rounded-2xl overflow-hidden transition-all duration-300 border border-slate-200 shadow-[0_8px_24px_rgba(17,17,17,0.05)] hover:shadow-[0_20px_42px_rgba(17,17,17,0.10)] hover:border-slate-300 flex flex-col h-full group hover:-translate-y-1">
      <div className="relative">
        <ProductGallery
          images={product.gallery}
          alt={product.name}
          price={displayPrice}
          teamColor={product.accentColor}
          onExpand={openViewer}
        />

        {product.isReferenceArtOnly ? (
          <div className="absolute top-3 left-3 z-10 bg-[#111111]/90 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm pointer-events-none">
            <ImageIcon className="w-3 h-3 text-[#E10600]" />
            Diseño de referencia
          </div>
        ) : product.hasConceptualVisual ? (
          <div className="absolute top-3 left-3 z-10 bg-[#111111]/85 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider pointer-events-none shadow-sm">
            Prenda bajo pedido
          </div>
        ) : null}
      </div>

      <ImageViewer
        src={viewerSrc}
        alt={product.name}
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        onPrev={viewerIdx > 0 ? () => setViewerIdx(viewerIdx - 1) : undefined}
        onNext={
          viewerIdx < product.gallery.length - 1 ? () => setViewerIdx(viewerIdx + 1) : undefined
        }
        imageLabel={viewerLabel}
        imageIndex={viewerIdx}
        imageCount={product.gallery.length}
      />

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">
            Escudería {product.team}
          </span>
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 mt-1 ring-1 ring-slate-200"
            style={{ backgroundColor: product.accentColor }}
            aria-hidden="true"
          />
        </div>

        <Link
          to={product.route}
          className="text-xl font-display font-extrabold text-[#111111] hover:text-[#E10600] uppercase italic tracking-tight leading-tight mb-2 transition-colors"
        >
          {product.name}
        </Link>

        <p className="text-slate-600 text-xs leading-relaxed mb-4 line-clamp-2">
          {product.description}
        </p>

        {/* Modality selector for Buzos */}
        {hasModalities && product.options && (
          <div className="mb-4">
            <label className="block text-[10px] font-bold text-slate-600 mb-2 uppercase tracking-[0.16em]">
              Tipo de buzo *
            </label>
            <div className="grid grid-cols-2 gap-2">
              {product.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedOptionId(opt.id);
                      setValidationError(null);
                    }}
                    aria-pressed={isSelected}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-[#E10600] bg-[#E10600] text-white shadow-sm'
                        : 'border-slate-300 bg-slate-50 text-[#111111] hover:border-[#111111] hover:bg-white'
                    }`}
                  >
                    <span className="block text-xs font-extrabold uppercase tracking-tight leading-tight">
                      {opt.id === 'deportivo' ? 'Deportivo' : 'Burda'}
                    </span>
                    <span
                      className={`block text-[11px] font-bold tabular-nums mt-0.5 ${
                        isSelected ? 'text-white/95' : 'text-[#E10600]'
                      }`}
                    >
                      ${opt.price.toLocaleString('es-CO')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!hasModalities && (
          <div className="mb-4 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Modelo único
            </span>
            <span className="text-xs font-extrabold text-[#111111]">
              Polo Polux · <span className="text-[#E10600] tabular-nums">$74.900 COP</span>
            </span>
          </div>
        )}

        <div className="mt-auto space-y-3.5">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-2 uppercase tracking-[0.16em]">
              Talla disponible *
            </label>
            <SizeSelector
              selectedSize={selectedSize}
              onSizeChange={(s) => {
                setSelectedSize(s);
                setValidationError(null);
              }}
              compact
            />
          </div>

          {validationError && (
            <p className="text-[11px] font-bold text-[#E10600] flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </p>
          )}

          <div className="pt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={handleOrder}
              className="flex-1 min-h-[48px] bg-[#E10600] hover:bg-red-700 text-white font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 shadow-[0_6px_18px_rgba(225,6,0,0.20)] active:scale-[0.98] px-3 py-2 text-xs sm:text-sm uppercase italic tracking-wide"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              Pedir por WhatsApp
            </button>
            <Link
              to={product.route}
              aria-label={`Ver ficha completa de ${product.name}`}
              className="min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-[#111111] hover:text-white hover:border-[#111111] text-[#111111] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1 transition-colors shrink-0"
            >
              Ficha
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default GarmentProductCard;
