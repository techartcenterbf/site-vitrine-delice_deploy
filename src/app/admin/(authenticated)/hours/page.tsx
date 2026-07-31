'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Save, Clock } from 'lucide-react';

interface OpeningHour {
  id: string;
  day: string;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
  order: number;
}

const DAYS_ORDER = [
  { name: 'Lundi', order: 1 },
  { name: 'Mardi', order: 2 },
  { name: 'Mercredi', order: 3 },
  { name: 'Jeudi', order: 4 },
  { name: 'Vendredi', order: 5 },
  { name: 'Samedi', order: 6 },
  { name: 'Dimanche', order: 7 },
];

export default function AdminHoursPage() {
  const { toast } = useToast();
  const [hours, setHours] = useState<OpeningHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchHours = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/hours');
      if (res.ok) {
        const data = await res.json();
        setHours(data.hours || []);
      }
    } catch {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les horaires',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchHours();
  }, [fetchHours]);

  const getHourForDay = (dayName: string): OpeningHour | undefined => {
    return hours.find((h) => h.day === dayName);
  };

  const updateHour = (dayName: string, field: keyof OpeningHour, value: string | boolean) => {
    setHours((prev) => {
      const existing = prev.find((h) => h.day === dayName);
      if (existing) {
        return prev.map((h) =>
          h.day === dayName ? { ...h, [field]: value } : h
        );
      } else {
        const dayInfo = DAYS_ORDER.find((d) => d.name === dayName);
        return [
          ...prev,
          {
            id: `new-${dayName.toLowerCase()}`,
            day: dayName,
            openTime: field === 'openTime' ? (value as string) : '11:00',
            closeTime: field === 'closeTime' ? (value as string) : '22:00',
            isClosed: field === 'isClosed' ? (value as boolean) : false,
            order: dayInfo?.order ?? 0,
          },
        ];
      }
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Ensure all 7 days are present
      const allHours = DAYS_ORDER.map((dayInfo) => {
        const existing = hours.find((h) => h.day === dayInfo.name);
        return (
          existing || {
            id: `new-${dayInfo.name.toLowerCase()}`,
            day: dayInfo.name,
            openTime: '11:00',
            closeTime: '22:00',
            isClosed: false,
            order: dayInfo.order,
          }
        );
      });

      const res = await fetch('/api/admin/hours', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hours: allHours }),
      });

      if (res.ok) {
        toast({
          title: 'Horaires sauvegardés',
          description: 'Les horaires ont été mis à jour avec succès',
        });
        fetchHours();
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#5C3D2E]" style={{ fontFamily: 'var(--font-playfair)' }}>
            Horaires d&apos;ouverture
          </h1>
          <p className="text-[#8B6F5E] mt-1">
            Définissez les horaires d&apos;ouverture du restaurant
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

      {/* Hours Table */}
      <Card className="border-[#E8D5C0]">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#E8751A]" />
            <CardTitle className="text-lg text-[#5C3D2E]">
              Horaires hebdomadaires
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Header row for desktop */}
              <div className="hidden sm:grid sm:grid-cols-[1fr_1fr_1fr_auto] gap-4 px-3 pb-2 border-b border-[#E8D5C0]">
                <span className="text-sm font-medium text-[#8B6F5E]">Jour</span>
                <span className="text-sm font-medium text-[#8B6F5E]">Ouverture</span>
                <span className="text-sm font-medium text-[#8B6F5E]">Fermeture</span>
                <span className="text-sm font-medium text-[#8B6F5E]">Fermé</span>
              </div>

              {DAYS_ORDER.map((dayInfo) => {
                const hour = getHourForDay(dayInfo.name);
                const isOpen = hour ? !hour.isClosed : true;

                return (
                  <div
                    key={dayInfo.name}
                    className={`rounded-lg border p-3 sm:p-0 sm:border-0 sm:grid sm:grid-cols-[1fr_1fr_1fr_auto] sm:gap-4 sm:items-center sm:px-3 sm:py-2 transition-colors ${
                      hour?.isClosed
                        ? 'border-red-200 bg-red-50/50'
                        : 'border-[#E8D5C0] bg-white sm:bg-transparent'
                    }`}
                  >
                    {/* Day name */}
                    <div className="flex items-center gap-2 mb-2 sm:mb-0">
                      <span className="font-medium text-[#5C3D2E]">
                        {dayInfo.name}
                      </span>
                      {hour?.isClosed && (
                        <Badge variant="secondary" className="bg-red-100 text-red-600 text-[10px] sm:hidden">
                          Fermé
                        </Badge>
                      )}
                    </div>

                    {/* Open time */}
                    <div className="flex items-center gap-2 mb-2 sm:mb-0">
                      <Label className="text-xs text-[#8B6F5E] sm:hidden">Ouverture:</Label>
                      <Input
                        type="time"
                        value={hour?.openTime || '11:00'}
                        onChange={(e) => updateHour(dayInfo.name, 'openTime', e.target.value)}
                        disabled={hour?.isClosed}
                        className="border-[#E8D5C0] focus:border-[#E8751A] h-9 text-sm"
                      />
                    </div>

                    {/* Close time */}
                    <div className="flex items-center gap-2 mb-2 sm:mb-0">
                      <Label className="text-xs text-[#8B6F5E] sm:hidden">Fermeture:</Label>
                      <Input
                        type="time"
                        value={hour?.closeTime || '22:00'}
                        onChange={(e) => updateHour(dayInfo.name, 'closeTime', e.target.value)}
                        disabled={hour?.isClosed}
                        className="border-[#E8D5C0] focus:border-[#E8751A] h-9 text-sm"
                      />
                    </div>

                    {/* Closed toggle */}
                    <div className="flex items-center gap-2">
                      <Label className="text-xs text-[#8B6F5E] sm:hidden">Fermé:</Label>
                      <Switch
                        checked={hour?.isClosed || false}
                        onCheckedChange={(checked) =>
                          updateHour(dayInfo.name, 'isClosed', checked)
                        }
                      />
                      {hour?.isClosed && (
                        <Badge variant="secondary" className="bg-red-100 text-red-600 text-[10px] hidden sm:inline-flex">
                          Fermé
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bottom Save */}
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
              Sauvegarder les horaires
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
