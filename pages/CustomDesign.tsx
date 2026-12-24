import React, { useState, useRef } from 'react';
import { ShirtSize, ShirtColor } from '../types';
import { Send, AlertTriangle, Camera, RefreshCcw, AlertCircle, Expand, ArrowUp } from 'lucide-react';
import SizeSelector from '../components/SizeSelector';
import ColorSelector from '../components/ColorSelector';
import ImageViewer from '../components/ImageViewer';

interface CustomShowcaseItem {
  id: string;
  title: string;
  tag: string;
  specs: string;
  description: string;
  frontSrc: string;
  backSrc: string;
  frontAlt: string;
  backAlt: string;
  inspirationNote: string;
}

const DELIVERED_CUSTOM_DESIGNS: CustomShowcaseItem[] = [
  {
    id: 'chuty-ubeat',
    title: 'Chuty #10 — Ubeat',
    tag: 'Manga corta',
    specs: 'Negro, azul y morado',
    description:
      'Sublimación full color con efecto splash azul y morado, logo Ubeat en el pecho, escudo Chuty y dorsal #10 en la espalda.',
    frontSrc: '/assets/aistudio/Gemini_Generated_Image_1658b8eeadc87dd4_0d9e65a8.png',
    backSrc: '/assets/aistudio/Gemini_Generated_Image_3b88b2640718bb52_dc557326.png',
    frontAlt: 'Camiseta personalizada Chuty #10 Ubeat - vista frontal',
    backAlt: 'Camiseta personalizada Chuty #10 Ubeat - vista espalda',
    inspirationNote: 'Me gusta el estilo de la camiseta Chuty #10 (splash azul/morado), quiero adaptarla con: ',
  },
  {
    id: 'papu-madrid-2024',
    title: 'Red Bull Batalla — Papu #12',
    tag: 'Manga larga',
    specs: 'Blanco y azul oscuro',
    description:
      'Buzo manga larga cuello redondo con gráfico Red Bull frontal, escudos Batalla en mangas, dorsal #12 y franja Madrid 2024.',
    frontSrc: '/assets/aistudio/Gemini_Generated_Image_11cbbd3ed4bfcd7d_58e861af.png',
    backSrc: '/assets/aistudio/Gemini_Generated_Image_142f4e75575d4d84_5efc9e16.png',
    frontAlt: 'Buzo manga larga personalizado Red Bull Batalla Papu #12 - vista frontal',
    backAlt: 'Buzo manga larga personalizado Red Bull Batalla Papu #12 - vista espalda',
    inspirationNote: 'Quiero un buzo manga larga inspirado en Red Bull Batalla (Papu #12) con: ',
  },
  {
    id: 'batalla-20-anos',
    title: 'Red Bull Batalla — 20 Años',
    tag: 'Edición Aniversario',
    specs: 'Rojo y azul marino (2005–2025)',
    description:
      'Diseño conmemorativo en franjas degradadas con toros en blanco al frente, escudo dorado 20 años y frase en la espalda.',
    frontSrc: '/assets/aistudio/Gemini_Generated_Image_1bc4c38bb4f77186_1a836a5a.png',
    backSrc: '/assets/aistudio/Gemini_Generated_Image_9a9356fa6045dea4_8819b0d7.png',
    frontAlt: 'Camiseta personalizada Red Bull Batalla Edición Aniversario 20 Años - vista frontal',
    backAlt: 'Camiseta personalizada Red Bull Batalla Edición Aniversario 20 Años - vista espalda',
    inspirationNote: 'Me encantó la Edición Aniversario 20 Años en rojo y azul marino, quiero personalizarla con: ',
  },
];

const SHOWCASE_SLIDES = DELIVERED_CUSTOM_DESIGNS.flatMap((item) => [
  {
    src: item.frontSrc,
    alt: item.frontAlt,
    label: `${item.title} · Frente`,
  },
  {
    src: item.backSrc,
    alt: item.backAlt,
    label: `${item.title} · Espalda`,
  },
]);

const CustomDesign: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [size, setSize] = useState<ShirtSize | null>(null);
  const [color, setColor] = useState<ShirtColor>(ShirtColor.BLANCO);
  const [description, setDescription] = useState('');
  const [cardSides, setCardSides] = useState<Record<string, 'front' | 'back'>>({});
  const [viewerSlideIdx, setViewerSlideIdx] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);
  const waNumber = '573004945790';

  const handleUseAsInspiration = (note: string) => {
    setDescription(note);
    setFormError(null);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      descriptionRef.current?.focus();
    }, 350);
  };

  const uploadToCloudinary = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'Qparche');

    try {
      const response = await fetch('https://api.cloudinary.com/v1_1/df9hx41ru/image/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error('Error uploading to Cloudinary:', error);
      return null;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOrder = async () => {
    setFormError(null);

    if (!size) {
      setFormError('Por favor selecciona una talla (S–XXL) antes de continuar.');
      return;
    }

    if (!selectedFile && !description.trim()) {
      setFormError('Por favor sube una imagen de referencia o describe tu idea antes de continuar.');
      descriptionRef.current?.focus();
      return;
    }

    let imageUrl: string | null = null;

    if (selectedFile) {
      setIsUploading(true);
      imageUrl = await uploadToCloudinary(selectedFile);
      setIsUploading(false);

      if (!imageUrl) {
        setFormError('No pudimos subir la imagen en este momento. Por favor intenta de nuevo o envíanosla directamente por WhatsApp.');
        return;
      }
    }

    const message = `Hola Q'Parche, quiero un diseño personalizado ($75.000 COP):

Tipo de prenda: Camiseta Personalizada (Sube tu Diseño)
Talla: ${size}
Color: ${color}
Idea/Notas: ${description.trim() || 'N/A'}
${imageUrl ? `\nImagen: ${imageUrl}` : '(Sin imagen adjunta)'}`;

    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 relative overflow-hidden">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-white via-rose-50/45 to-slate-100 bg-circuit-grid py-12 sm:py-16 px-4 border-b border-slate-200 relative z-10 overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 right-1/4 w-[380px] h-[240px] rounded-full blur-[110px] opacity-15"
          style={{ backgroundColor: '#E10600' }}
          aria-hidden="true"
        />
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-2">
            Diseño a tu medida
          </p>
          <h1 className="font-display font-extrabold mb-3 text-slate-900 uppercase italic text-4xl sm:text-6xl leading-none tracking-tight">
            Crea tu Camiseta
          </h1>
          <p className="text-base sm:text-lg text-slate-600 font-medium max-w-2xl mx-auto">
            Sube tu diseño o describe tu idea. Nosotros la llevamos a sublimación full color en Barranquilla.
          </p>
        </div>
      </section>

      <div
        ref={formSectionRef}
        className="max-w-5xl mx-auto py-10 sm:py-14 px-4 sm:px-6 lg:px-8 relative z-10 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column: Upload */}
          <div className="space-y-6">
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className="border-2 border-dashed border-slate-300 rounded-3xl p-8 text-center hover:border-[#E10600] hover:bg-red-50/40 transition-all cursor-pointer group bg-slate-50 flex flex-col justify-center min-h-[320px]"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
              />

              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Vista previa de tu diseño"
                    className="max-h-64 mx-auto rounded-2xl shadow-md object-contain bg-white p-2 border border-slate-200"
                  />
                  <div className="mt-4 text-sm text-slate-600 font-bold group-hover:text-[#E10600]">
                    Toca aquí para cambiar la imagen
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 bg-white border border-slate-200 rounded-full flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-sm text-slate-500 group-hover:text-[#E10600] group-hover:border-red-200">
                    <Camera className="w-9 h-9" />
                  </div>
                  <p className="font-display font-extrabold text-2xl uppercase italic mb-1 text-slate-900 group-hover:text-[#E10600]">
                    Sube tu Imagen
                  </p>
                  <p className="text-sm text-slate-500 px-6">
                    Toca aquí para seleccionar un diseño, escudo o referencia.
                  </p>
                </div>
              )}
            </div>

            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200 flex gap-3 items-start">
              <AlertTriangle className="text-amber-600 w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-950 leading-relaxed font-medium">
                <strong>Nota:</strong> Al hacer tu pedido se abrirá WhatsApp con tu solicitud. Recuerda subir aquí tu foto o describir los detalles para que nuestro equipo prepare tu muestra.
              </p>
            </div>
          </div>

          {/* Right Column: Configuration */}
          <div>
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-[0_12px_36px_rgba(15,23,42,0.06)] lg:sticky lg:top-24">
              <div className="flex justify-between items-center mb-7 border-b border-slate-200 pb-5">
                <h2 className="text-3xl font-display font-extrabold text-slate-900 uppercase italic">
                  Configuración
                </h2>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                    Precio Único
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#E10600] tabular-nums">
                    $75.000 COP
                  </p>
                </div>
              </div>

              <div className="mb-7">
                <label className="block text-xs font-bold text-slate-600 mb-3 uppercase tracking-wider">
                  Talla
                </label>
                <SizeSelector selectedSize={size} onSizeChange={setSize} />
              </div>

              <div className="mb-7">
                <label className="block text-xs font-bold text-slate-600 mb-3 uppercase tracking-wider">
                  Color base de camiseta
                </label>
                <ColorSelector selectedColor={color} onColorChange={setColor} />
              </div>

              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-600 mb-2.5 uppercase tracking-wider">
                  Observaciones / Detalles
                </label>
                <textarea
                  ref={descriptionRef}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Ej: Quiero mi nombre 'Miguel' en la espalda, número 10, estilo deportivo..."
                  className="w-full bg-slate-50 border border-slate-300 focus:border-[#E10600] focus:bg-white rounded-2xl p-4 text-sm outline-none resize-none h-32 transition-colors text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {formError && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-medium flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleOrder}
                disabled={isUploading}
                className={`w-full min-h-[56px] bg-[#E10600] hover:bg-red-700 text-white font-extrabold rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_8px_20px_rgba(225,6,0,0.22)] text-base sm:text-lg uppercase italic tracking-wide ${
                  isUploading ? 'opacity-75 cursor-wait' : 'hover:-translate-y-0.5'
                }`}
              >
                {isUploading ? (
                  <>
                    <RefreshCcw className="w-5 h-5 animate-spin" />
                    Subiendo imagen...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Pedir por WhatsApp
                  </>
                )}
              </button>

              <p className="text-center mt-3.5 text-xs sm:text-sm text-slate-500 font-medium">
                Se abrirá un chat directo con nuestro taller para confirmar detalles.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delivered Custom Designs Showcase */}
      <section className="border-t border-slate-200 bg-slate-50/75 py-14 sm:py-20 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#E10600] mb-2">
              Trabajos entregados
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-slate-900 uppercase italic tracking-tight leading-none mb-3">
              Algunas de nuestras personalizadas
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              Referencias reales diseñadas y entregadas bajo pedido. Alterna entre frente y espalda, amplía para ver cada detalle o úsalas como inspiración para crear la tuya.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {DELIVERED_CUSTOM_DESIGNS.map((item, idx) => {
              const side = cardSides[item.id] || 'front';
              const activeSrc = side === 'front' ? item.frontSrc : item.backSrc;
              const activeAlt = side === 'front' ? item.frontAlt : item.backAlt;
              const slideIdx = idx * 2 + (side === 'front' ? 0 : 1);

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-[0_8px_28px_rgba(15,23,42,0.05)] hover:border-slate-300 transition-all flex flex-col"
                >
                  {/* Visual Preview */}
                  <div className="relative bg-white p-4 sm:p-5 border-b border-slate-100">
                    <button
                      type="button"
                      onClick={() => setViewerSlideIdx(slideIdx)}
                      aria-label={`Ampliar ${item.title} (${side === 'front' ? 'frente' : 'espalda'})`}
                      className="group relative block w-full aspect-[4/5] rounded-2xl overflow-hidden bg-slate-50 cursor-zoom-in"
                    >
                      <img
                        src={activeSrc}
                        alt={activeAlt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-900/80 text-white text-[11px] font-bold backdrop-blur-sm opacity-90 group-hover:opacity-100 transition-opacity">
                        <Expand className="w-3.5 h-3.5" />
                        Ampliar
                      </span>
                    </button>

                    {/* Front / Back Switcher */}
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 w-full">
                        <button
                          type="button"
                          onClick={() =>
                            setCardSides((prev) => ({ ...prev, [item.id]: 'front' }))
                          }
                          className={`flex-1 py-2 text-xs font-extrabold uppercase tracking-wider rounded-lg transition-all ${
                            side === 'front'
                              ? 'bg-[#111111] text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Frente
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCardSides((prev) => ({ ...prev, [item.id]: 'back' }))
                          }
                          className={`flex-1 py-2 text-xs font-extrabold uppercase tracking-wider rounded-lg transition-all ${
                            side === 'back'
                              ? 'bg-[#111111] text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Espalda
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E10600]">
                          {item.tag}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {item.specs}
                        </span>
                      </div>
                      <h3 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 uppercase italic tracking-tight mb-2">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUseAsInspiration(item.inspirationNote)}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-[#E10600] hover:text-[#E10600] bg-slate-50 hover:bg-red-50/40 text-xs font-extrabold uppercase tracking-wider text-slate-800 transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      Usar como referencia
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <ImageViewer
        src={viewerSlideIdx !== null ? SHOWCASE_SLIDES[viewerSlideIdx].src : ''}
        alt={viewerSlideIdx !== null ? SHOWCASE_SLIDES[viewerSlideIdx].alt : ''}
        isOpen={viewerSlideIdx !== null}
        onClose={() => setViewerSlideIdx(null)}
        onPrev={() =>
          setViewerSlideIdx((prev) =>
            prev === null ? null : (prev - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length
          )
        }
        onNext={() =>
          setViewerSlideIdx((prev) =>
            prev === null ? null : (prev + 1) % SHOWCASE_SLIDES.length
          )
        }
        imageLabel={viewerSlideIdx !== null ? SHOWCASE_SLIDES[viewerSlideIdx].label : undefined}
        imageIndex={viewerSlideIdx ?? undefined}
        imageCount={SHOWCASE_SLIDES.length}
      />
    </div>
  );
};

export default CustomDesign;
