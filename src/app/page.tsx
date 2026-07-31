'use client';

import Header from '@/components/restaurant/Header';
import HeroSection from '@/components/restaurant/HeroSection';
import AboutSection from '@/components/restaurant/AboutSection';
import MenuSection from '@/components/restaurant/MenuSection';
import GallerySection from '@/components/restaurant/GallerySection';
import ContactSection from '@/components/restaurant/ContactSection';
import Footer from '@/components/restaurant/Footer';
import WhatsAppButton from '@/components/restaurant/WhatsAppButton';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <AboutSection />
        <MenuSection />
        <GallerySection />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
