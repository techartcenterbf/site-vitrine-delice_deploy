'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';

interface GalleryImage {
  id: string;
  src: string;
  alt: string;
}

const defaultImages = [
  { src: '/images/gallery1.png', alt: 'Ambiance chaleureuse du restaurant' },
  { src: '/images/gallery2.png', alt: 'Plats traditionnels burkinabè' },
  { src: '/images/gallery3.png', alt: 'Décoration africaine authentique' },
  { src: '/images/gallery4.png', alt: 'Service attentif et souriant' },
  { src: '/images/gallery5.png', alt: 'Spécialités culinaires du Faso' },
  { src: '/images/gallery6.png', alt: 'Soirée ambiance au restaurant' },
];

export default function GallerySection() {
  const [images, setImages] = useState<GalleryImage[]>(defaultImages as GalleryImage[]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedAlt, setSelectedAlt] = useState<string>('');

  useEffect(() => {
    fetch('/api/gallery')
      .then(res => res.json())
      .then(data => {
        if (data.images && data.images.length > 0) {
          setImages(data.images);
        }
      })
      .catch(() => {});
  }, []);

  const openImage = (src: string, alt: string) => {
    setSelectedImage(src);
    setSelectedAlt(alt);
  };

  const closeImage = () => {
    setSelectedImage(null);
    setSelectedAlt('');
  };

  return (
    <section id="galerie" className="bg-restaurant-warm-white py-16 md:py-24 px-4 md:px-6">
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
            L&apos;ambiance et nos plats
          </h2>
          <div className="decorative-divider max-w-xs mx-auto mt-4">
            <span className="text-restaurant-orange text-xl">✦</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {images.map((image, index) => (
            <motion.div
              key={image.id || image.src}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="group cursor-pointer"
              onClick={() => openImage(image.src, image.alt)}
            >
              <div className="relative overflow-hidden rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300">
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full aspect-[4/3] object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-restaurant-brown/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                  <p className="text-white text-sm md:text-base font-medium px-4 text-center">
                    {image.alt}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Lightbox Dialog */}
        <Dialog open={!!selectedImage} onOpenChange={(open) => !open && closeImage()}>
          <DialogContent className="max-w-4xl p-0 bg-black/95 border-none overflow-hidden">
            <DialogTitle className="sr-only">{selectedAlt}</DialogTitle>
            {selectedImage && (
              <div className="relative">
                <img
                  src={selectedImage}
                  alt={selectedAlt}
                  className="w-full max-h-[80vh] object-contain"
                />
                <p className="text-white/80 text-center py-4 text-sm">{selectedAlt}</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
