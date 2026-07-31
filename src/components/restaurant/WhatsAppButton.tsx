'use client';

import { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export default function WhatsAppButton() {
  const [whatsapp, setWhatsapp] = useState('22661418849');

  useEffect(() => {
    fetch('/api/content')
      .then(res => res.json())
      .then(data => {
        if (data['contact-whatsapp']) {
          setWhatsapp(data['contact-whatsapp']);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Réserver sur WhatsApp"
            className="fixed bottom-6 right-6 z-[9999] flex items-center justify-center w-14 h-14 md:w-16 md:h-16 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-2xl whatsapp-pulse transition-colors duration-200"
          >
            <MessageCircle className="h-7 w-7 md:h-8 md:w-8" />
          </a>
        </TooltipTrigger>
        <TooltipContent
          side="left"
          className="bg-restaurant-brown text-restaurant-beige border-none"
        >
          <p>Réserver sur WhatsApp</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
