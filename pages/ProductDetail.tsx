import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MessageCircle,
  Truck,
  CreditCard,
  Clock,
  ShieldCheck,
  AlertCircle,
  Expand,
  Check,
} from 'lucide-react';
import { ShirtSize } from '../types';
import {
  ALL_STORE_PRODUCTS,
  STORE_PRODUCT_BY_ID,
  buildWhatsappOrderUrl,
} from '../data/collectionsData';
import SizeSelector from '../components/SizeSelector';
import ImageViewer from '../components/ImageViewer';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const product = id ? STORE_PRODUCT_BY_ID[id] : undefined;

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<ShirtSize | null>(null);
  const [customName, setCustomName] = useState('');
  const [customNumber, setCustomNumber] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setActiveImgIdx(0);
    setSelectedOptionId(null);
    setSelectedSize(null);
    setCustomName('');
    setCustomNumber('');
    setValidationError(null);
  }, [id]);

  // Inject Schema.org Product JSON-LD dynamically
  useEffect(() => {
    if (!product) return;
    const scriptId = 'qparche-product-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://qparche.vercel.app';
    const lowPrice = product.options
      ? Math.min(...product.options.map((o) => o.price))
      : product.price;
    const highPrice = product.options
      ? Math.max(...product.options.map((o) => o.price))
      : product.price;

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      image: product.gallery.map((g) => `${origin}${g.src}`),
      brand: {
        '@type': 'Brand',
        name: "Q'Parche",
      },
      category: product.garmentTypeLabel,
      offers:
        lowPrice === highPrice
          ? {
              '@type': 'Offer',
              priceCurrency: 'COP',
              price: String(lowPrice),
              availability: 'https://schema.org/MadeToOrder',
              url: `${origin}${product.route}`,
            }
          : {
              '@type': 'AggregateOffer',
              priceCurrency: 'COP',
              lowPrice: String(lowPrice),
              highPrice: String(highPrice),
              offerCount: String(product.options?.length || 2),
              availability: 'https://schema.org/MadeToOrder',
              url: `${origin}${product.route}`,
            },
    };

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-white flex items-center justify-center px-4 py-16">
        <div className="max-w-md text-center p-8 rounded-3xl border border-slate-200 bg-slate-50">
          <h1 className="font-display font-extrabold text-3xl uppercase italic text-[#111111] mb-3">
            Producto no encontrado
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            El modelo que buscas no está disponible en el catálogo actual. Explora nuestras colecciones completas.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/camisetas"
              className="px-5 py-3 rounded-xl bg-[#E10600] text-white font-bold text-xs uppercase tracking-wider"
            >
              Ver Camisetas F1
            </Link>
            <Link
              to="/buzos"
              className="px-5 py-3 rounded-xl bg-[#111111] text-white font-bold text-xs uppercase tracking-wider"
            >
              Ver Buzos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hasModalities = Boolean(product.options && product.options.length > 0);
  const selectedOption = hasModalities
    ? product.options!.find((o) => o.id === selectedOptionId) || null
    : null;
  const activePrice = selectedOption ? selectedOption.price : product.price;
  const currentGalleryItem = product.gallery[activeImgIdx] || product.gallery[0];

  const backRoute =
    product.collection === 'buzos'
      ? '/buzos'
      : product.collection === 'polos'
      ? '/polos'
      : '/camisetas';
  const backLabel =
    product.collection === 'buzos'
      ? 'Volver a Buzos'
      : product.collection === 'polos'
      ? 'Volver a Polos Polux'
      : 'Volver a Camisetas F1';

  const relatedProducts = ALL_STORE_PRODUCTS.filter(
    (p) => p.id !== product.id && (p.collection === product.collection || p.teamKey === product.teamKey)
  ).slice(0, 4);

  const handleOrder = () => {
    if (hasModalities && !selectedOption) {
      setValidationError('Debes elegir el tipo de buzo (Deportivo o Burda) antes de pedir.');
      return;
    }
    if (!selectedSize) {
      setValidationError('Debes seleccionar una talla (S, M, L, XL o XXL) antes de pedir.');
      return;
    }

    setValidationError(null);
    const url = buildWhatsappOrderUrl({
      productName: product.name,
      team: product.team,
      garmentType: selectedOption ? selectedOption.garmentTypeName : product.garmentTypeLabel,
      size: selectedSize,
      priceCop: activePrice,
      customName: product.customizableNameNumber ? customName : undefined,
      customNumber: product.customizableNameNumber ? customNumber : undefined,
    });

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-[#111111] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            to={backRoute}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-600 hover:text-[#E10600] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Link>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
            Q&apos;Parche · {product.garmentTypeLabel}
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-[0_18px_50px_rgba(17,17,17,0.07)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Gallery */}
            <div className="lg:col-span-6 p-5 sm:p-8 bg-slate-50/60 border-b lg:border-b-0 lg:border-r border-slate-200">
              <div
                onClick={() => setViewerOpen(true)}
                className="aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-slate-200 relative cursor-pointer group"
              >
                <img
                  src={currentGalleryItem.src}
                  alt={`${product.name} — ${currentGalleryItem.label}`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${
                    currentGalleryItem.focalClass ||
                    'transition-transform duration-500 group-hover:scale-[1.03]'
                  }`}
                />
                <div className="absolute top-3 left-3 bg-[#111111]/90 text-white px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                  {currentGalleryItem.label}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewerOpen(true);
                  }}
                  aria-label="Ampliar fotografía"
                  className="absolute bottom-3 right-3 w-10 h-10 rounded-xl bg-white/95 text-[#111111] border border-slate-200 shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <Expand className="w-4 h-4" />
                </button>
                <div
                  className="absolute bottom-0 inset-x-0 h-1.5"
                  style={{ backgroundColor: product.accentColor }}
                />
              </div>

              {product.gallery.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-2.5">
                  {product.gallery.map((g, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className={`aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all bg-white ${
                        idx === activeImgIdx
                          ? 'border-[#E10600] shadow-sm'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={g.src}
                        alt={g.label}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${g.focalClass || ''}`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Configuration & Buy */}
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-3 h-3 rounded-full ring-1 ring-slate-200"
                    style={{ backgroundColor: product.accentColor }}
                  />
                  <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#E10600]">
                    Escudería {product.team}
                  </span>
                </div>

                <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#111111] uppercase italic tracking-tight leading-none mb-3">
                  {product.name}
                </h1>

                <div className="flex flex-wrap items-baseline gap-3 mb-4 pb-4 border-b border-slate-200">
                  <span className="text-3xl sm:text-4xl font-extrabold text-[#111111] tabular-nums">
                    {hasModalities && !selectedOption ? 'Desde ' : ''}$
                    {activePrice.toLocaleString('es-CO')} COP
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {selectedOption
                      ? selectedOption.garmentTypeName
                      : hasModalities
                      ? 'Deportivo $84.900 · Burda $99.900'
                      : product.garmentTypeLabel}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                  {product.description}
                </p>

                {/* Buzo Modality Selector */}
                {hasModalities && product.options && (
                  <div className="mb-6">
                    <label className="block text-xs font-extrabold uppercase tracking-[0.16em] text-[#111111] mb-2.5">
                      1. Selecciona el tipo de buzo *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                            className={`p-3.5 rounded-2xl border text-left transition-all ${
                              isSelected
                                ? 'border-[#E10600] bg-[#E10600] text-white shadow-sm'
                                : 'border-slate-300 bg-slate-50 text-[#111111] hover:border-[#111111] hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold text-sm uppercase tracking-tight">
                                {opt.label}
                              </span>
                              <span
                                className={`font-extrabold text-sm tabular-nums ${
                                  isSelected ? 'text-white' : 'text-[#E10600]'
                                }`}
                              >
                                ${opt.price.toLocaleString('es-CO')}
                              </span>
                            </div>
                            <p
                              className={`text-[11px] mt-1 ${
                                isSelected ? 'text-white/90' : 'text-slate-600'
                              }`}
                            >
                              {opt.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2.5 text-[11px] text-slate-500 font-medium">
                      Ambos comparten el mismo diseño gráfico en buzo base sin capucha (cuello redondo). Capucha opcional con costo adicional.
                    </p>
                  </div>
                )}

                {/* Size Selector */}
                <div className="mb-6">
                  <label className="block text-xs font-extrabold uppercase tracking-[0.16em] text-[#111111] mb-2.5">
                    {hasModalities ? '2. Selecciona tu talla *' : '1. Selecciona tu talla *'}
                  </label>
                  <SizeSelector
                    selectedSize={selectedSize}
                    onSizeChange={(s) => {
                      setSelectedSize(s);
                      setValidationError(null);
                    }}
                  />
                </div>

                {/* F1 Custom Name & Number */}
                {product.customizableNameNumber && (
                  <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#111111]">
                      2. Personalización en espalda (incluida sin costo extra)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        maxLength={18}
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value.toUpperCase())}
                        placeholder="Nombre (ej: MIGUEL)"
                        className="sm:col-span-2 min-h-[44px] bg-white border border-slate-300 focus:border-[#E10600] rounded-xl px-3.5 py-2 text-sm font-semibold uppercase text-[#111111] placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 outline-none"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={3}
                        value={customNumber}
                        onChange={(e) =>
                          setCustomNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 3))
                        }
                        placeholder="Número (ej: 11)"
                        className="min-h-[44px] bg-white border border-slate-300 focus:border-[#E10600] rounded-xl px-3.5 py-2 text-sm font-extrabold tabular-nums text-[#111111] placeholder:font-normal placeholder:text-slate-400 outline-none"
                      />
                    </div>
                  </div>
                )}

                {validationError && (
                  <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-[#E10600] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleOrder}
                  className="w-full min-h-[56px] px-6 py-4 rounded-xl bg-[#E10600] hover:bg-red-700 text-white font-extrabold text-base uppercase italic tracking-wide flex items-center justify-center gap-2.5 shadow-[0_8px_22px_rgba(225,6,0,0.24)] transition-all hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  Pedir ahora por WhatsApp
                </button>
              </div>

              {/* Verified Details */}
              <div className="pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Envío gratis Barranquilla y Soledad · Nacional por Interrapidísimo.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" />
                  <span>Confección bajo pedido en 2 a 3 días hábiles.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CreditCard className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                  <span>Reserva 50% (Nequi, Daviplata, Bancolombia) · Saldo contra entrega.</span>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Garantía de reemplazo por defectos reportados dentro de 3 días.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase italic text-[#111111] mb-6">
              También te puede interesar
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.id}
                  to={rel.route}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-slate-300 hover:-translate-y-1 transition-all shadow-xs flex flex-col"
                >
                  <div className="aspect-[4/5] bg-slate-50 relative overflow-hidden">
                    <img
                      src={rel.image}
                      alt={rel.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute bottom-0 inset-x-0 h-1"
                      style={{ backgroundColor: rel.accentColor }}
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      {rel.garmentTypeLabel}
                    </span>
                    <p className="font-display font-extrabold text-base uppercase italic text-[#111111] line-clamp-1">
                      {rel.name}
                    </p>
                    <p className="text-xs font-extrabold text-[#E10600] tabular-nums mt-1 inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      {rel.options && rel.options.length > 0 ? 'Desde ' : ''}$
                      {rel.price.toLocaleString('es-CO')} COP
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <ImageViewer
        src={currentGalleryItem.src}
        alt={product.name}
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        onPrev={activeImgIdx > 0 ? () => setActiveImgIdx(activeImgIdx - 1) : undefined}
        onNext={
          activeImgIdx < product.gallery.length - 1
            ? () => setActiveImgIdx(activeImgIdx + 1)
            : undefined
        }
        imageLabel={currentGalleryItem.label}
        imageIndex={activeImgIdx}
        imageCount={product.gallery.length}
      />
    </div>
  );
};

export default ProductDetail;
