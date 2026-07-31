'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Save, FileText, Home, Info, Phone } from 'lucide-react';

interface ContentItem {
  id: string;
  key: string;
  value: string;
}

const CONTENT_SECTIONS = [
  {
    title: "Page d'accueil",
    icon: Home,
    fields: [
      { key: 'hero-title', label: 'Titre principal', type: 'input' },
      { key: 'hero-subtitle', label: 'Sous-titre', type: 'input' },
      { key: 'hero-welcome', label: 'Texte de bienvenue', type: 'textarea' },
    ],
  },
  {
    title: 'À propos',
    icon: Info,
    fields: [
      { key: 'about-history', label: 'Notre Histoire', type: 'textarea' },
      { key: 'about-philosophy', label: 'Notre Philosophie', type: 'textarea' },
    ],
  },
  {
    title: 'Contact',
    icon: Phone,
    fields: [
      { key: 'contact-phone', label: 'Téléphone', type: 'input' },
      { key: 'contact-email', label: 'Email', type: 'input' },
      { key: 'contact-address', label: 'Adresse', type: 'input' },
      { key: 'contact-whatsapp', label: 'Numéro WhatsApp', type: 'input' },
      { key: 'restaurant-name', label: 'Nom du restaurant', type: 'input' },
    ],
  },
];

export default function AdminContentPage() {
  const { toast } = useToast();
  const [contentMap, setContentMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchContent = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/content');
      if (res.ok) {
        const data = await res.json();
        const map: Record<string, string> = {};
        for (const item of data.content as ContentItem[]) {
          map[item.key] = item.value;
        }
        setContentMap(map);
      }
    } catch {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger le contenu',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const items = Object.entries(contentMap).map(([key, value]) => ({
        key,
        value,
      }));

      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });

      if (res.ok) {
        toast({
          title: 'Contenu sauvegardé',
          description: 'Les modifications ont été enregistrées avec succès',
        });
      } else {
        const data = await res.json();
        toast({
          title: 'Erreur',
          description: data.error || 'Impossible de sauvegarder',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'Erreur',
        description: 'Erreur de connexion au serveur',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const updateField = (key: string, value: string) => {
    setContentMap((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#5C3D2E]" style={{ fontFamily: 'var(--font-playfair)' }}>
            Contenu du site
          </h1>
          <p className="text-[#8B6F5E] mt-1">
            Modifiez les textes et informations affichés sur le site
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving || loading}
          className="bg-[#E8751A] hover:bg-[#D06815] text-white"
        >
          {saving ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Sauvegarde...
            </span>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Sauvegarder
            </>
          )}
        </Button>
      </div>

      {/* Content Sections */}
      <div className="space-y-6">
        {CONTENT_SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <Card key={section.title} className="border-[#E8D5C0]">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-[#E8751A]" />
                  <CardTitle className="text-lg text-[#5C3D2E]">{section.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {loading ? (
                  section.fields.map((field) => (
                    <div key={field.key} className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ))
                ) : (
                  section.fields.map((field) => (
                    <div key={field.key} className="space-y-2">
                      <Label htmlFor={field.key} className="text-[#5C3D2E]">
                        {field.label}
                      </Label>
                      {field.type === 'textarea' ? (
                        <Textarea
                          id={field.key}
                          value={contentMap[field.key] || ''}
                          onChange={(e) => updateField(field.key, e.target.value)}
                          rows={4}
                          className="border-[#E8D5C0] focus:border-[#E8751A]"
                        />
                      ) : (
                        <Input
                          id={field.key}
                          value={contentMap[field.key] || ''}
                          onChange={(e) => updateField(field.key, e.target.value)}
                          className="border-[#E8D5C0] focus:border-[#E8751A]"
                        />
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Bottom Save Button */}
      <div className="flex justify-end pb-4">
        <Button
          onClick={handleSave}
          disabled={saving || loading}
          className="bg-[#E8751A] hover:bg-[#D06815] text-white"
        >
          {saving ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Sauvegarde...
            </span>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Sauvegarder toutes les modifications
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
