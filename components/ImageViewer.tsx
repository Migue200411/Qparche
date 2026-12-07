import React, { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageViewerProps {
  src: string;
  alt: string;
  isOpen: boolean;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  imageLabel?: string;
  imageIndex?: number;
  imageCount?: number;
}

const ImageViewer: React.FC<ImageViewerProps> = ({
  src,
  alt,
  isOpen,
  onClose,
  onPrev,
  onNext,
  imageLabel,
  imageIndex,
  imageCount,
}) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }, [isOpen, src]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) {
        e.preventDefault();
        onPrev();
      }
      if (e.key === 'ArrowRight' && onNext) {
        e.preventDefault();
        onNext();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, onPrev, onNext]);

  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.5, 5));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((prev) => {
      const newScale = Math.max(prev - 0.5, 1);
      if (newScale === 1) setPosition({ x: 0, y: 0 });
      return newScale;
    });
  }, []);

  const handleReset = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (scale <= 1) return;
      e.preventDefault();
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    },
    [scale, position]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    },
    [isDragging, dragStart]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (scale <= 1 || e.touches.length !== 1) return;
      const touch = e.touches[0];
      setIsDragging(true);
      setDragStart({ x: touch.clientX - position.x, y: touch.clientY - position.y });
    },
    [scale, position]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      if (scale > 1) {
        e.preventDefault();
        e.stopPropagation();
      }
      const touch = e.touches[0];
      setPosition({ x: touch.clientX - dragStart.x, y: touch.clientY - dragStart.y });
    },
    [isDragging, dragStart, scale]
  );

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setScale((prev) => Math.min(prev + 0.3, 5));
    } else {
      setScale((prev) => {
        const newScale = Math.max(prev - 0.3, 1);
        if (newScale === 1) setPosition({ x: 0, y: 0 });
        return newScale;
      });
    }
  }, []);

  const handleDoubleClick = useCallback(() => {
    if (scale > 1) {
      handleReset();
    } else {
      setScale(2.5);
    }
  }, [scale, handleReset]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === containerRef.current && scale <= 1) {
        onClose();
      }
    },
    [scale, onClose]
  );

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-slate-950/92 backdrop-blur-md flex items-center justify-center"
      style={{ touchAction: 'none' }}
      role="dialog"
      aria-modal="true"
      aria-label={alt}
    >
      {/* Controls */}
      <div className="absolute top-4 right-4 z-[110] flex gap-2">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Acercar imagen"
          className="w-11 h-11 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-slate-900 shadow-md transition-colors"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Alejar imagen"
          className="w-11 h-11 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-slate-900 shadow-md transition-colors"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Restablecer zoom"
          className="w-11 h-11 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-slate-900 shadow-md transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar visor"
          className="w-11 h-11 bg-[#E10600] hover:bg-red-700 rounded-full flex items-center justify-center text-white shadow-md transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Zoom indicator */}
      {scale > 1 && (
        <div className="absolute top-4 left-4 z-[110] bg-white/95 rounded-full px-3.5 py-1.5 text-slate-900 text-xs font-extrabold tabular-nums shadow">
          {Math.round(scale * 100)}%
        </div>
      )}

      {/* Navigation arrows */}
      {onPrev && scale <= 1 && (
        <button
          type="button"
          onClick={onPrev}
          aria-label="Imagen anterior"
          className="absolute left-3 top-1/2 -translate-y-1/2 z-[110] w-11 h-11 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-slate-900 shadow-md transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}
      {onNext && scale <= 1 && (
        <button
          type="button"
          onClick={onNext}
          aria-label="Imagen siguiente"
          className="absolute right-3 top-1/2 -translate-y-1/2 z-[110] w-11 h-11 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-slate-900 shadow-md transition-colors"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Bottom info */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[110] flex flex-col items-center gap-1.5">
        {imageLabel && scale <= 1 && (
          <div className="bg-white/95 rounded-full px-4 py-1.5 text-slate-900 text-xs font-bold shadow">
            {imageLabel}
            {imageIndex != null && imageCount != null && (
              <span className="text-slate-500 ml-2 tabular-nums">
                {imageIndex + 1} / {imageCount}
              </span>
            )}
          </div>
        )}
        {scale <= 1 && (
          <div className="bg-slate-900/80 backdrop-blur-sm rounded-full px-4 py-1 text-white/80 text-[11px] font-medium">
            {onPrev || onNext ? 'Flechas para navegar · ' : ''}Doble clic para zoom
          </div>
        )}
      </div>

      {/* Image container */}
      <div
        ref={containerRef}
        className="w-full h-full flex items-center justify-center overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onClick={handleBackdropClick}
        style={{ cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in' }}
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-full max-w-[90vw] max-h-[85vh] object-contain select-none pointer-events-none"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.2s ease-out',
          }}
          draggable={false}
        />
      </div>
    </div>,
    document.body
  );
};

export default ImageViewer;
