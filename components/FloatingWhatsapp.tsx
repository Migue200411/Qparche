import React from 'react';
import { MessageCircle } from 'lucide-react';

const FloatingWhatsapp: React.FC = () => {
  const waNumber = '573004945790';
  const waMessage = "Hola Q'Parche 👋 Quiero pedir una camiseta.";

  return (
    <a
      href={`https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 bg-[#25D366] hover:bg-[#1ebe5d] text-white w-12 h-12 rounded-full shadow-[0_8px_24px_rgba(15,23,42,0.18)] ring-2 ring-white transition-transform hover:scale-105 active:scale-95 flex items-center justify-center"
      aria-label="Contactar por WhatsApp"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
};

export default FloatingWhatsapp;