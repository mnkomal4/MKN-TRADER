import {MessageCircle} from 'lucide-react';
import {buildWhatsAppUrl} from '../data/materials';

export function FloatingWhatsApp() {
  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order via WhatsApp"
      className="group fixed right-4 bottom-4 z-30 flex h-13 items-center gap-2.5 rounded-full bg-[#15803D] px-4 text-sm font-semibold text-white shadow-lg transition-transform duration-150 hover:scale-105 hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden whitespace-nowrap sm:inline">WhatsApp Order</span>
    </a>
  );
}
