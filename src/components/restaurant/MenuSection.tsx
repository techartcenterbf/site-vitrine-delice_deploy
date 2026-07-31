'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Utensils, Flame } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  isAvailable: boolean;
  isFeatured: boolean;
}

const categoryLabels: Record<string, string> = {
  'burkinabe': 'Spécialités Burkinabè',
  'africaine': 'Spécialités Africaines',
  'menu-du-jour': 'Menu du Jour',
};

function MenuCard({ item }: { item: MenuItem }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden transition-shadow hover:shadow-lg bg-restaurant-warm-white border-none">
        <CardContent className="p-4 md:p-6">
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4
                  className="text-base md:text-lg font-bold text-restaurant-brown"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  {item.name}
                </h4>
                {item.isFeatured && (
                  <Badge className="bg-restaurant-orange text-white text-xs shrink-0">
                    Vedette
                  </Badge>
                )}
              </div>
              <p className="text-sm text-restaurant-brown/70">{item.description}</p>
            </div>
            <span className="text-lg md:text-xl font-bold text-restaurant-orange whitespace-nowrap">
              {item.price.toLocaleString('fr-FR')} F
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function MenuSection() {
  const [activeTab, setActiveTab] = useState('burkinabe');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.json())
      .then(data => setMenuItems(data.menu || []))
      .catch(() => {});
  }, []);

  const menuDuJour = menuItems.filter(item => item.category === 'menu-du-jour');
  const burkinabeItems = menuItems.filter(item => item.category === 'burkinabe');
  const africaineItems = menuItems.filter(item => item.category === 'africaine');

  return (
    <section id="menu" className="bg-restaurant-beige py-16 md:py-24 px-4 md:px-6">
      <div className="max-w-5xl mx-auto">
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
            Notre Carte
          </h2>
          <div className="decorative-divider max-w-xs mx-auto mt-4">
            <span className="text-restaurant-orange text-xl">✦</span>
          </div>
        </motion.div>

        {/* Menu du Jour - Highlighted */}
        {menuDuJour.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="mb-10 md:mb-14"
          >
            <div className="bg-restaurant-brown rounded-2xl p-4 md:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-restaurant-orange/10 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-restaurant-orange/10 rounded-full translate-y-1/2 -translate-x-1/2" />

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <Flame className="h-7 w-7 text-restaurant-orange" />
                  <h3
                    className="text-xl md:text-2xl font-bold text-restaurant-warm-white"
                    style={{ fontFamily: 'var(--font-playfair)' }}
                  >
                    Menu du Jour
                  </h3>
                  <Badge className="bg-restaurant-orange text-white">Nouveau</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {menuDuJour.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/15 transition-colors"
                    >
                      <p className="text-sm text-restaurant-orange font-medium mb-1">{item.name}</p>
                      <p className="text-base md:text-lg font-semibold text-white mb-2">
                        {item.description}
                      </p>
                      <p className="text-xl font-bold text-restaurant-orange">
                        {item.price.toLocaleString('fr-FR')} F
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Category Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full max-w-md mx-auto grid grid-cols-2 bg-restaurant-warm-white shadow-md rounded-full p-1 mb-8 h-auto">
              <TabsTrigger
                value="burkinabe"
                className="rounded-full py-2.5 data-[state=active]:bg-restaurant-orange data-[state=active]:text-white data-[state=active]:shadow-md transition-all text-sm md:text-base font-medium"
              >
                <Utensils className="mr-2 h-4 w-4" />
                Spécialités Burkinabè
              </TabsTrigger>
              <TabsTrigger
                value="africaines"
                className="rounded-full py-2.5 data-[state=active]:bg-restaurant-orange data-[state=active]:text-white data-[state=active]:shadow-md transition-all text-sm md:text-base font-medium"
              >
                <Utensils className="mr-2 h-4 w-4" />
                Spécialités Africaines
              </TabsTrigger>
            </TabsList>

            <TabsContent value="burkinabe" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {burkinabeItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.08 }}
                  >
                    <MenuCard item={item} />
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="africaines" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {africaineItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.08 }}
                  >
                    <MenuCard item={item} />
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </section>
  );
}
