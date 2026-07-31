'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface SiteContent {
  'contact-phone'?: string;
  'contact-email'?: string;
  'contact-address'?: string;
  'contact-whatsapp'?: string;
  [key: string]: string | undefined;
}

interface OpeningHour {
  id: string;
  day: string;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export default function ContactSection() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [content, setContent] = useState<SiteContent>({});
  const [hours, setHours] = useState<OpeningHour[]>([]);
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    telephone: '',
    message: '',
    website: '', // honeypot — must stay empty (humans won't see/fill it)
  });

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
  const phoneHref = `tel:+${phone.replace(/\s/g, '')}`;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast({
          title: 'Message envoyé !',
          description: 'Nous vous répondrons dans les plus brefs délais.',
        });
        setFormData({ nom: '', email: '', telephone: '', message: '', website: '' });
      } else if (res.status === 429) {
        const data = await res.json().catch(() => ({}));
        toast({
          title: 'Trop de tentatives',
          description: data.error || "Trop de messages envoyés. Réessayez plus tard.",
          variant: 'destructive',
        });
      } else {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erreur serveur');
      }
    } catch {
      toast({
        title: 'Erreur',
        description: "Impossible d'envoyer le message. Veuillez réessayer.",
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatHours = () => {
    if (hours.length === 0) {
      return (
        <>
          <p className="text-restaurant-brown/70">Lundi - Samedi : 11h00 - 22h00</p>
          <p className="text-restaurant-brown/70">Dimanche : 12h00 - 20h00</p>
        </>
      );
    }
    return hours.map((h) => (
      <p key={h.id} className="text-restaurant-brown/70">
        {h.day} : {h.isClosed ? 'Fermé' : `${h.openTime} - ${h.closeTime}`}
      </p>
    ));
  };

  return (
    <section id="contact" className="bg-restaurant-beige py-16 md:py-24 px-4 md:px-6">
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
            Nous Contacter / Réserver
          </h2>
          <div className="decorative-divider max-w-xs mx-auto mt-4">
            <span className="text-restaurant-orange text-xl">✦</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
          {/* Left: Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
          >
            <Card className="bg-restaurant-warm-white border-none shadow-lg">
              <CardContent className="p-4 md:p-8">
                <h3
                  className="text-xl md:text-2xl font-bold text-restaurant-brown mb-6"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  Envoyez-nous un message
                </h3>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="nom" className="text-restaurant-brown font-medium">
                      Nom
                    </Label>
                    <Input
                      id="nom"
                      name="nom"
                      value={formData.nom}
                      onChange={handleChange}
                      required
                      placeholder="Votre nom complet"
                      className="border-restaurant-orange/20 focus:border-restaurant-orange bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-restaurant-brown font-medium">
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="votre@email.com"
                      className="border-restaurant-orange/20 focus:border-restaurant-orange bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="telephone" className="text-restaurant-brown font-medium">
                      Téléphone
                    </Label>
                    <Input
                      id="telephone"
                      name="telephone"
                      type="tel"
                      value={formData.telephone}
                      onChange={handleChange}
                      placeholder="+226 XX XX XX XX"
                      className="border-restaurant-orange/20 focus:border-restaurant-orange bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-restaurant-brown font-medium">
                      Message
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      placeholder="Votre message ou demande de réservation..."
                      rows={4}
                      className="border-restaurant-orange/20 focus:border-restaurant-orange bg-white resize-none"
                    />
                  </div>

                  {/* Honeypot: invisible to humans, bots fill it and get silently rejected. */}
                  <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', top: 'auto', width: 1, height: 1, overflow: 'hidden' }}>
                    <label htmlFor="website">Laisser vide</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      value={formData.website}
                      onChange={handleChange}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-restaurant-red hover:bg-restaurant-red/90 text-white py-6 text-base font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Envoi en cours...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Send className="h-4 w-4" />
                        Envoyer le message
                      </span>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right: Contact Info + Map */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            {/* Contact Details */}
            <Card className="bg-restaurant-warm-white border-none shadow-lg">
              <CardContent className="p-4 md:p-8 space-y-5">
                <h3
                  className="text-xl md:text-2xl font-bold text-restaurant-brown"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  Informations
                </h3>

                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-restaurant-orange/10 rounded-xl shrink-0">
                      <Phone className="h-5 w-5 text-restaurant-orange" />
                    </div>
                    <div>
                      <p className="font-semibold text-restaurant-brown">Téléphone</p>
                      <a
                        href={phoneHref}
                        className="text-restaurant-brown/70 hover:text-restaurant-orange transition-colors"
                      >
                        {phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-restaurant-orange/10 rounded-xl shrink-0">
                      <Mail className="h-5 w-5 text-restaurant-orange" />
                    </div>
                    <div>
                      <p className="font-semibold text-restaurant-brown">Email</p>
                      <a
                        href={`mailto:${email}`}
                        className="text-restaurant-brown/70 hover:text-restaurant-orange transition-colors"
                      >
                        {email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-restaurant-orange/10 rounded-xl shrink-0">
                      <MapPin className="h-5 w-5 text-restaurant-orange" />
                    </div>
                    <div>
                      <p className="font-semibold text-restaurant-brown">Adresse</p>
                      <p className="text-restaurant-brown/70">{address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-restaurant-orange/10 rounded-xl shrink-0">
                      <Clock className="h-5 w-5 text-restaurant-orange" />
                    </div>
                    <div>
                      <p className="font-semibold text-restaurant-brown">Horaires d&apos;ouverture</p>
                      {formatHours()}
                    </div>
                  </div>
                </div>

                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium transition-colors shadow-md"
                >
                  <MessageCircle className="h-5 w-5" />
                  Réserver sur WhatsApp
                </a>
              </CardContent>
            </Card>

            {/* Google Maps */}
            <Card className="bg-restaurant-warm-white border-none shadow-lg overflow-hidden">
              <div className="aspect-[16/10] md:aspect-[16/9]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d123456.78901234567!2d-1.5333!3d12.3666!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xe1e9b7f84c0c0c7%3A0x50f4f4e0c0c0c0c7!2sOuagadougou%2C%20Burkina%20Faso!5e0!3m2!1sfr!2sbf!4v1234567890"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Carte - Le Délice du Faso à Ouagadougou"
                  className="w-full h-full"
                />
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
