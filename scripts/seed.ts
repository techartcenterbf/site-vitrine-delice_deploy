import { db } from '../src/lib/db';

async function seed() {
  console.log('🌱 Seeding database...');

  // Seed Menu Items
  const menuItems = [
    // Spécialités Burkinabè
    { name: 'Riz Gras', description: 'Riz cuit dans une sauce tomate onctueuse avec légumes et viande', price: 2500, category: 'burkinabe', isFeatured: true, order: 1 },
    { name: 'Tô avec Sauce Gombo', description: 'Pâte de mil ou maïs accompagnée de sauce gombo', price: 1500, category: 'burkinabe', order: 2 },
    { name: 'Tô avec Sauce Arachide', description: 'Pâte de mil ou maïs avec sauce arachide riche', price: 2000, category: 'burkinabe', order: 3 },
    { name: 'Babenda', description: 'Riz mélangé aux légumes feuilles et poisson fumé', price: 2000, category: 'burkinabe', order: 4 },
    { name: 'Poulet Bicyclette', description: 'Poulet de campagne grillé aux épices locales', price: 3000, category: 'burkinabe', isFeatured: true, order: 5 },
    // Spécialités Africaines
    { name: 'Maafe', description: "Ragoût de viande à la sauce d'arachide, servi avec riz", price: 3000, category: 'africaine', isFeatured: true, order: 1 },
    { name: 'Attiéké au Poisson', description: 'Couscous de manioc avec poisson grillé', price: 2500, category: 'africaine', order: 2 },
    { name: 'Aloko avec Sauce Piquante', description: 'Bananes plantain frites avec sauce pimentée', price: 1500, category: 'africaine', order: 3 },
    { name: 'Soupe Kandja', description: "Soupe de gombo à l'huile de palme avec poisson", price: 2000, category: 'africaine', order: 4 },
    { name: 'Thieboudienne', description: 'Riz au poisson sauce tomate, spécialité sénégalaise', price: 3000, category: 'africaine', order: 5 },
    // Menu du Jour
    { name: 'Plat du Jour Lundi', description: 'Riz Gras Spécial', price: 2000, category: 'menu-du-jour', order: 1 },
    { name: 'Plat du Jour Mardi', description: 'Tô Double Sauce', price: 1800, category: 'menu-du-jour', order: 2 },
    { name: 'Plat du Jour Mercredi', description: 'Maafe Royal', price: 2500, category: 'menu-du-jour', order: 3 },
  ];

  for (const item of menuItems) {
    await db.menuItem.upsert({
      where: { id: `seed-${item.category}-${item.order}` },
      update: item,
      create: { id: `seed-${item.category}-${item.order}`, ...item },
    });
  }
  console.log(`✅ ${menuItems.length} menu items seeded`);

  // Seed Site Content
  const siteContent = [
    { key: 'hero-title', value: 'Le Délice du Faso' },
    { key: 'hero-subtitle', value: "L'authentique saveur du Burkina à Ouagadougou" },
    { key: 'hero-welcome', value: 'Bienvenue au Délice du Faso, votre table de prédilection à Ouagadougou. Nous vous invitons à découvrir une cuisine traditionnelle burkinabè et des spécialités africaines préparées avec passion et des produits locaux de qualité. Vivez une expérience culinaire authentique dans un cadre chaleureux.' },
    { key: 'about-history', value: "Né d'une passion pour la gastronomie de notre terroir, Le Délice du Faso a pour mission de valoriser le patrimoine culinaire burkinabè. Situé au cœur de Ouagadougou, notre restaurant est un lieu de rencontre où la tradition et la modernité se marient pour le plus grand plaisir de vos papilles." },
    { key: 'about-philosophy', value: "Nous croyons fermement à la qualité de notre terroir. C'est pourquoi nous sélectionnons rigoureusement des produits locaux frais pour confectionner nos plats. Chaque assiette servie est une invitation au voyage et à la découverte des vraies saveurs africaines." },
    { key: 'contact-phone', value: '+226 61 41 88 49' },
    { key: 'contact-email', value: 'techartcenterbf@gmail.com' },
    { key: 'contact-address', value: 'Ouagadougou, Burkina Faso' },
    { key: 'contact-whatsapp', value: '22661418849' },
    { key: 'restaurant-name', value: 'Le Délice du Faso' },
  ];

  for (const content of siteContent) {
    await db.siteContent.upsert({
      where: { key: content.key },
      update: { value: content.value },
      create: content,
    });
  }
  console.log(`✅ ${siteContent.length} site content entries seeded`);

  // Seed Opening Hours
  const hours = [
    { day: 'Lundi', openTime: '11:00', closeTime: '22:00', order: 1 },
    { day: 'Mardi', openTime: '11:00', closeTime: '22:00', order: 2 },
    { day: 'Mercredi', openTime: '11:00', closeTime: '22:00', order: 3 },
    { day: 'Jeudi', openTime: '11:00', closeTime: '22:00', order: 4 },
    { day: 'Vendredi', openTime: '11:00', closeTime: '22:00', order: 5 },
    { day: 'Samedi', openTime: '11:00', closeTime: '22:00', order: 6 },
    { day: 'Dimanche', openTime: '12:00', closeTime: '20:00', order: 7 },
  ];

  for (const hour of hours) {
    await db.openingHour.upsert({
      where: { id: `seed-hour-${hour.order}` },
      update: hour,
      create: { id: `seed-hour-${hour.order}`, ...hour },
    });
  }
  console.log(`✅ ${hours.length} opening hours seeded`);

  // Seed Gallery Images
  const galleryImages = [
    { src: '/images/gallery1.png', alt: 'Ambiance chaleureuse du restaurant', order: 1 },
    { src: '/images/gallery2.png', alt: 'Épices et ingrédients locaux', order: 2 },
    { src: '/images/gallery3.png', alt: 'Terrasse du restaurant', order: 3 },
    { src: '/images/gallery4.png', alt: 'Plats traditionnels burkinabè', order: 4 },
    { src: '/images/gallery5.png', alt: 'Poisson grillé et accompagnements', order: 5 },
    { src: '/images/gallery6.png', alt: 'Boissons traditionnelles', order: 6 },
  ];

  for (const img of galleryImages) {
    await db.galleryImage.upsert({
      where: { id: `seed-gallery-${img.order}` },
      update: img,
      create: { id: `seed-gallery-${img.order}`, ...img },
    });
  }
  console.log(`✅ ${galleryImages.length} gallery images seeded`);

  console.log('🎉 Seeding complete!');
}

seed()
  .catch(console.error)
  .finally(() => db.$disconnect());
