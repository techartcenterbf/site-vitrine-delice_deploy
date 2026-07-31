'use client';

import { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Clock, Utensils } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface SiteContent {
  'contact-phone'?: string;
  'contact-email'?: string;
  'contact-address'?: string;
  'contact-whatsapp'?: string;
  'restaurant-name'?: string;
  [key: string]: string | undefined;
}

interface OpeningHour {
  id: string;
  day: string;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

const quickLinks = [
  { href: '#accueil', label: 'Accueil' },
  { href: '#apropos', label: 'À propos' },
  { href: '#menu', label: 'Menu' },
  { href: '#galerie', label: 'Galerie' },
  { href: '#contact', label: 'Contact' },
];

export default function Footer() {
  const [content, setContent] = useState<SiteContent>({});
  const [hours, setHours] = useState<OpeningHour[]>([]);

  useEffect(() => {
    fetch('/api/content')
      .then(res => res.json())
      .then(data => setContent(data))
      .catch(() => {});

    fetch('/api/hours')
      .then(res => res.json())
      .then(data => setHours(data.hours || []))
      .catch(() => {});
  }, []);

  const phone = content['contact-phone'] || '+226 61 41 88 49';
  const email = content['contact-email'] || 'techartcenterbf@gmail.com';
  const address = content['contact-address'] || 'Ouagadougou, Burkina Faso';
  const whatsapp = content['contact-whatsapp'] || '22661418849';
  const restaurantName = content['restaurant-name'] || 'Le Délice du Faso';

  const handleClick = (href: string) => {
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const formatFooterHours = () => {
    if (hours.length === 0) {
      return (
        <>
          <li className="flex justify-between">
            <span>Lundi - Samedi</span>
            <span>11h - 22h</span>
          </li>
          <li className="flex justify-between">
            <span>Dimanche</span>
            <span>12h - 20h</span>
          </li>
        </>
      );
    }
    return hours.map((h) => (
      <li key={h.id} className="flex justify-between">
        <span>{h.day}</span>
        <span>{h.isClosed ? 'Fermé' : `${h.openTime.slice(0, 5)} - ${h.closeTime.slice(0, 5)}`}</span>
      </li>
    ));
  };

  return (
    <footer className="bg-restaurant-brown text-restaurant-beige mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {/* Logo & Description */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/images/logo.png"
                alt={`Logo ${restaurantName}`}
                className="h-12 w-12 object-contain rounded-full bg-white/10 p-1"
              />
              <span
                className="text-xl font-bold text-restaurant-warm-white"
                style={{ fontFamily: 'var(--font-playfair)' }}
              >
                {restaurantName}
              </span>
            </div>
            <p className="text-restaurant-beige/70 text-sm leading-relaxed">
              Votre table de prédilection à Ouagadougou pour une cuisine traditionnelle burkinabè
              authentique et des spécialités africaines préparées avec passion.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              className="text-lg font-bold text-restaurant-warm-white mb-4 flex items-center gap-2"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              <Utensils className="h-4 w-4 text-restaurant-orange" />
              Liens Rapides
            </h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() => handleClick(link.href)}
                    className="text-restaurant-beige/70 hover:text-restaurant-orange transition-colors text-sm"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4
              className="text-lg font-bold text-restaurant-warm-white mb-4 flex items-center gap-2"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              <Phone className="h-4 w-4 text-restaurant-orange" />
              Contact
            </h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-restaurant-beige/70">
                <Phone className="h-4 w-4 text-restaurant-orange shrink-0" />
                <a
                  href={`tel:+${phone.replace(/\s/g, '')}`}
                  className="hover:text-restaurant-orange transition-colors"
                >
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm text-restaurant-beige/70">
                <Mail className="h-4 w-4 text-restaurant-orange shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-restaurant-orange transition-colors"
                >
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-restaurant-beige/70">
                <MapPin className="h-4 w-4 text-restaurant-orange shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h4
              className="text-lg font-bold text-restaurant-warm-white mb-4 flex items-center gap-2"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              <Clock className="h-4 w-4 text-restaurant-orange" />
              Horaires
            </h4>
            <ul className="space-y-2 text-sm text-restaurant-beige/70">
              {formatFooterHours()}
            </ul>
            <div className="mt-4">
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Phone className="h-4 w-4" />
                Réserver
              </a>
            </div>
          </div>
        </div>

        <Separator className="my-8 bg-restaurant-beige/20" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-restaurant-beige/50">
          <p>
            © {new Date().getFullYear()} {restaurantName}. Tous droits réservés.
          </p>
          <p>
            Fait avec ❤️ à Ouagadougou, Burkina Faso
          </p>
        </div>
      </div>
    </footer>
  );
}
