import React, { useEffect, useRef } from 'react';
import { X, Sparkles } from 'lucide-react';
import ShirtAssistant from './ShirtAssistant';
import {
  createUuid,
  getOrCreateAnonymousSessionId,
  trackCommercialEvent,
} from '../services/analyticsClient';

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const AssistantDrawer: React.FC<AssistantDrawerProps> = ({ isOpen, onClose }) => {
  const openCountRef = useRef(0);

  useEffect(() => {
    if (!isOpen) return;
    openCountRef.current += 1;
    const sessionId = getOrCreateAnonymousSessionId();
    trackCommercialEvent({
      eventType: 'assistant_opened',
      eventId: `drawer-open-${sessionId}-${openCountRef.current}-${createUuid().slice(0, 8)}`,
      sessionId,
      metadata: { placement: 'drawer' },
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Encuentra tu camiseta con IA"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full sm:max-w-2xl max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E10600]" />
            <span className="font-display font-extrabold text-base sm:text-lg text-slate-900 uppercase italic">
              Encuentra tu camiseta con IA
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-900 hover:bg-[#E10600] text-white transition-colors flex items-center justify-center shadow-xs"
            aria-label="Cerrar asistente"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-4 bg-white">
          <ShirtAssistant compact onNavigateAway={onClose} />
        </div>
      </div>
    </div>
  );
};

export default AssistantDrawer;
