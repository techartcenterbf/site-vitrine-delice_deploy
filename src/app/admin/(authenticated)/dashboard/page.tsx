'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  Utensils,
  Mail,
  Image,
  Plus,
  Eye,
  FileText,
  Clock,
} from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  category: string;
  isAvailable: boolean;
}

interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface GalleryImage {
  id: string;
  alt: string;
  isActive: boolean;
}

export default function AdminDashboardPage() {
  const { toast } = useToast();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [menuRes, messagesRes, galleryRes] = await Promise.all([
          fetch('/api/admin/menu'),
          fetch('/api/admin/messages'),
          fetch('/api/admin/gallery'),
        ]);

        if (menuRes.ok) {
          const menuData = await menuRes.json();
          setMenuItems(menuData.items || []);
        }
        if (messagesRes.ok) {
          const msgData = await messagesRes.json();
          setMessages(msgData.messages || []);
        }
        if (galleryRes.ok) {
          const galleryData = await galleryRes.json();
          setGalleryImages(galleryData.images || []);
        }
      } catch {
        toast({
          title: 'Erreur',
          description: 'Impossible de charger les données du tableau de bord',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [toast]);

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const recentMessages = messages.slice(0, 5);

  const stats = [
    {
      title: 'Plats au menu',
      value: menuItems.length,
      icon: Utensils,
      color: 'bg-[#E8751A]/10 text-[#E8751A]',
      href: '/admin/menu',
    },
    {
      title: 'Messages non lus',
      value: unreadCount,
      icon: Mail,
      color: 'bg-red-100 text-red-600',
      href: '/admin/messages',
    },
    {
      title: 'Images dans la galerie',
      value: galleryImages.length,
      icon: Image,
      color: 'bg-green-100 text-green-600',
      href: '/admin/gallery',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#5C3D2E]" style={{ fontFamily: 'var(--font-playfair)' }}>
          Tableau de bord
        </h1>
        <p className="text-[#8B6F5E] mt-1">
          Bienvenue dans l&apos;administration de Le Délice du Faso
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="border-[#E8D5C0]">
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))
        ) : (
          stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link key={stat.title} href={stat.href}>
                <Card className="border-[#E8D5C0] hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm text-[#8B6F5E]">{stat.title}</p>
                        <p className="text-2xl font-bold text-[#5C3D2E]">{stat.value}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })
        )}
      </div>

      {/* Quick Actions + Recent Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="border-[#E8D5C0]">
          <CardHeader>
            <CardTitle className="text-lg text-[#5C3D2E]">Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/admin/menu">
              <Button variant="outline" className="w-full justify-start gap-2 border-[#E8D5C0] text-[#5C3D2E] hover:bg-[#F5E6D0] hover:text-[#5C3D2E]">
                <Plus className="h-4 w-4" />
                Ajouter un plat
              </Button>
            </Link>
            <Link href="/admin/messages">
              <Button variant="outline" className="w-full justify-start gap-2 border-[#E8D5C0] text-[#5C3D2E] hover:bg-[#F5E6D0] hover:text-[#5C3D2E]">
                <Eye className="h-4 w-4" />
                Voir les messages
                {unreadCount > 0 && (
                  <Badge className="ml-auto bg-red-500 text-white text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </Button>
            </Link>
            <Link href="/admin/content">
              <Button variant="outline" className="w-full justify-start gap-2 border-[#E8D5C0] text-[#5C3D2E] hover:bg-[#F5E6D0] hover:text-[#5C3D2E]">
                <FileText className="h-4 w-4" />
                Modifier le contenu
              </Button>
            </Link>
            <Link href="/admin/hours">
              <Button variant="outline" className="w-full justify-start gap-2 border-[#E8D5C0] text-[#5C3D2E] hover:bg-[#F5E6D0] hover:text-[#5C3D2E]">
                <Clock className="h-4 w-4" />
                Gérer les horaires
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Messages */}
        <Card className="border-[#E8D5C0] lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg text-[#5C3D2E]">Messages récents</CardTitle>
            {messages.length > 0 && (
              <Link href="/admin/messages">
                <Button variant="ghost" size="sm" className="text-[#E8751A] hover:text-[#D06815]">
                  Voir tout
                </Button>
              </Link>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentMessages.length === 0 ? (
              <p className="text-[#8B6F5E] text-sm text-center py-8">
                Aucun message pour le moment
              </p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {recentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      msg.isRead
                        ? 'border-[#E8D5C0] bg-white'
                        : 'border-[#E8751A]/30 bg-[#E8751A]/5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-[#5C3D2E]">{msg.name}</span>
                        {!msg.isRead && (
                          <Badge className="bg-[#E8751A] text-white text-[10px] px-1.5 py-0">
                            Nouveau
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-[#8B6F5E]">
                        {new Date(msg.createdAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-[#8B6F5E] mb-1">{msg.email}</p>
                    <p className="text-sm text-[#5C3D2E] line-clamp-2">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
