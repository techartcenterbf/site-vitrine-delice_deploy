'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';

const navLinks = [
  { href: '#accueil', label: 'Accueil' },
  { href: '#apropos', label: 'À propos' },
  { href: '#menu', label: 'Menu' },
  { href: '#galerie', label: 'Galerie' },
  { href: '#contact', label: 'Contact' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('accueil');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      const sections = navLinks.map((link) => link.href.replace('#', ''));
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120) {
            setActiveSection(sections[i]);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => handleClick('#accueil')}
          className="flex items-center gap-2 md:gap-3 group"
          aria-label="Retour à l'accueil"
        >
          <img
            src="/images/logo.png"
            alt="Logo Le Délice du Faso"
            className="h-9 w-9 md:h-12 md:w-12 object-contain rounded-full"
          />
          <span
            className={`font-heading text-lg md:text-xl font-bold transition-colors ${
              scrolled ? 'text-restaurant-brown' : 'text-white'
            } group-hover:text-restaurant-orange`}
            style={{ fontFamily: 'var(--font-playfair)' }}
          >
            Le Délice du Faso
          </span>
        </button>

        {/* Desktop Navigation */}
        <ul className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <li key={link.href}>
              <button
                onClick={() => handleClick(link.href)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeSection === link.href.replace('#', '')
                    ? scrolled
                      ? 'bg-restaurant-orange text-white'
                      : 'bg-white/20 text-white backdrop-blur-sm'
                    : scrolled
                      ? 'text-restaurant-brown hover:text-restaurant-orange hover:bg-restaurant-orange/10'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Mobile Menu */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              className={`${scrolled ? 'text-restaurant-brown' : 'text-white'}`}
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 bg-restaurant-warm-white p-0">
            <SheetTitle className="sr-only">Menu de navigation</SheetTitle>
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-3 p-6 border-b border-restaurant-orange/20">
                <img
                  src="/images/logo.png"
                  alt="Logo"
                  className="h-10 w-10 object-contain rounded-full"
                />
                <span
                  className="text-lg font-bold text-restaurant-brown"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  Le Délice du Faso
                </span>
              </div>
              <nav className="flex-1 p-4">
                <ul className="space-y-1">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <button
                        onClick={() => handleClick(link.href)}
                        className={`w-full text-left px-4 py-3 rounded-lg text-base font-medium transition-all ${
                          activeSection === link.href.replace('#', '')
                            ? 'bg-restaurant-orange text-white'
                            : 'text-restaurant-brown hover:bg-restaurant-orange/10 hover:text-restaurant-orange'
                        }`}
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="p-6 border-t border-restaurant-orange/20">
                <a
                  href="https://wa.me/22661418849"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  Réserver sur WhatsApp
                </a>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </motion.header>
  );
}
