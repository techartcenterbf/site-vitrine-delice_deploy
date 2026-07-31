'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface SiteContent {
  'hero-title'?: string;
  'hero-subtitle'?: string;
  'hero-welcome'?: string;
  'contact-whatsapp'?: string;
  [key: string]: string | undefined;
}

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  isFeatured: boolean;
  imageUrl: string | null;
}

const defaultFeaturedDishes = [
  {
    image: '/images/dish1.png',
    name: 'Riz Gras',
    description: 'Riz cuit dans une sauce tomate onctueuse avec légumes et viande',
  },
  {
    image: '/images/dish2.png',
    name: 'Tô avec Sauce Gombo',
    description: 'Pâte de mil accompagnée de sauce gombo traditionnelle',
  },
  {
    image: '/images/dish3.png',
    name: 'Poulet Bicyclette',
    description: 'Poulet de campagne grillé aux épices locales du Burkina',
  },
];

export default function HeroSection() {
  const [content, setContent] = useState<SiteContent>({});
  const [featuredDishes, setFeaturedDishes] = useState(defaultFeaturedDishes);

  useEffect(() => {
    fetch('/api/content')
      .then(res => res.json())
      .then(data => setContent(data))
      .catch(() => {});

    fetch('/api/menu')
      .then(res => res.json())
      .then(data => {
        const featured = data.menu
          ?.filter((item: MenuItem) => item.isFeatured)
          .slice(0, 3);
        if (featured && featured.length > 0) {
          setFeaturedDishes(
            featured.map((item: MenuItem) => ({
              image: item.imageUrl || `/images/dish${(featured.indexOf(item) % 3) + 1}.png`,
              name: item.name,
              description: item.description || '',
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const whatsapp = content['contact-whatsapp'] || '22661418849';

  const scrollToMenu = () => {
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const openWhatsApp = () => {
    window.open(`https://wa.me/${whatsapp}`, '_blank');
  };

  return (
    <section id="accueil" className="relative">
      {/* Hero Background */}
      <div className="relative min-h-screen flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero.png"
            alt="Le Délice du Faso - Restaurant Burkinabè"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        </div>

        <div className="relative z-10 text-center px-4 md:px-6 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <h1
              className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-4 md:mb-6"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              {content['hero-title'] || 'Le Délice du Faso'}
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="text-lg sm:text-xl md:text-2xl text-white/90 mb-8 md:mb-10"
          >
            {content['hero-subtitle'] || "L'authentique saveur du Burkina à Ouagadougou"}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              onClick={scrollToMenu}
              size="lg"
              className="bg-restaurant-orange hover:bg-restaurant-orange/90 text-white px-8 py-6 text-base md:text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              Découvrir notre Menu
            </Button>
            <Button
              onClick={openWhatsApp}
              size="lg"
              variant="outline"
              className="bg-green-600/90 hover:bg-green-700 text-white border-green-600 hover:border-green-700 px-8 py-6 text-base md:text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Réserver sur WhatsApp
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-8 w-8 text-white/70" />
          </motion.div>
        </motion.div>
      </div>

      {/* Welcome Text */}
      <div className="bg-restaurant-warm-white py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <h2
              className="text-2xl md:text-4xl font-bold text-restaurant-brown mb-6"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Bienvenue au Délice du Faso
            </h2>
            <p className="text-base md:text-lg text-restaurant-brown/80 leading-relaxed max-w-3xl mx-auto">
              {content['hero-welcome'] || 'Votre table de prédilection à Ouagadougou. Nous vous invitons à découvrir une cuisine traditionnelle burkinabè et des spécialités africaines préparées avec passion et des produits locaux de qualité. Vivez une expérience culinaire authentique dans un cadre chaleureux.'}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Featured Dishes */}
      <div className="bg-restaurant-beige py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10 md:mb-14"
          >
            <h2
              className="text-2xl md:text-4xl font-bold text-restaurant-brown"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Nos Plats Phares
            </h2>
            <div className="decorative-divider max-w-xs mx-auto mt-4">
              <span className="text-restaurant-orange text-xl">✦</span>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {featuredDishes.map((dish, index) => (
              <motion.div
                key={dish.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <Card className="overflow-hidden bg-restaurant-warm-white border-none shadow-lg hover:shadow-xl transition-shadow duration-300 group">
                  <div className="relative overflow-hidden aspect-[4/3]">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  </div>
                  <CardContent className="p-4 md:p-6">
                    <h3
                      className="text-lg md:text-xl font-bold text-restaurant-brown mb-2"
                      style={{ fontFamily: 'var(--font-playfair)' }}
                    >
                      {dish.name}
                    </h3>
                    <p className="text-sm md:text-base text-restaurant-brown/70">
                      {dish.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
