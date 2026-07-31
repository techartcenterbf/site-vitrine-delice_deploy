'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Star } from 'lucide-react';

interface SiteContent {
  'about-history'?: string;
  'about-philosophy'?: string;
  [key: string]: string | undefined;
}

export default function AboutSection() {
  const [content, setContent] = useState<SiteContent>({});

  useEffect(() => {
    fetch('/api/content')
      .then(res => res.json())
      .then(data => setContent(data))
      .catch(() => {});
  }, []);

  return (
    <section id="apropos" className="bg-restaurant-warm-white py-16 md:py-24 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 md:mb-14"
        >
          <h2
            className="text-3xl md:text-5xl font-bold text-restaurant-brown"
            style={{ fontFamily: 'var(--font-playfair)' }}
          >
            À Propos
          </h2>
          <div className="decorative-divider max-w-xs mx-auto mt-4">
            <span className="text-restaurant-orange text-xl">✦</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16 items-center">
          {/* Left: Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            {/* Notre Histoire */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Star className="h-6 w-6 text-restaurant-orange fill-restaurant-orange" />
                <h3
                  className="text-xl md:text-2xl font-bold text-restaurant-brown"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  Notre Histoire
                </h3>
              </div>
              <p className="text-base md:text-lg text-restaurant-brown/80 leading-relaxed">
                {content['about-history'] || "Né d'une passion pour la gastronomie de notre terroir, Le Délice du Faso a pour mission de valoriser le patrimoine culinaire burkinabè. Situé au cœur de Ouagadougou, notre restaurant est un lieu de rencontre où la tradition et la modernité se marient pour le plus grand plaisir de vos papilles."}
              </p>
            </div>

            {/* Notre Philosophie */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Heart className="h-6 w-6 text-restaurant-red fill-restaurant-red" />
                <h3
                  className="text-xl md:text-2xl font-bold text-restaurant-brown"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  Notre Philosophie
                </h3>
              </div>
              <p className="text-base md:text-lg text-restaurant-brown/80 leading-relaxed">
                {content['about-philosophy'] || "Nous croyons fermement à la qualité de notre terroir. C'est pourquoi nous sélectionnons rigoureusement des produits locaux frais pour confectionner nos plats. Chaque assiette servie est une invitation au voyage et à la découverte des vraies saveurs africaines."}
              </p>
            </div>
          </motion.div>

          {/* Right: Images */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-4 md:space-y-6">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden rounded-2xl shadow-lg"
                >
                  <img
                    src="/images/about1.png"
                    alt="Intérieur chaleureux du restaurant Le Délice du Faso"
                    className="w-full aspect-[3/4] object-cover"
                  />
                </motion.div>
              </div>
              <div className="space-y-4 md:space-y-6 pt-8 md:pt-12">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden rounded-2xl shadow-lg"
                >
                  <img
                    src="/images/about2.png"
                    alt="Préparation des plats traditionnels burkinabè"
                    className="w-full aspect-[3/4] object-cover"
                  />
                </motion.div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-restaurant-orange/10 rounded-full -z-10" />
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-restaurant-beige rounded-full -z-10" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
