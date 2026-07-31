'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Mail,
  Trash2,
  Eye,
  Phone,
  MailIcon,
  User,
  MessageSquare,
} from 'lucide-react';

interface Message {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/messages');
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les messages',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const unreadCount = messages.filter((m) => !m.isRead).length;

  const markAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: 'PUT',
      });
      if (res.ok) {
        toast({
          title: 'Message lu',
          description: 'Le message a été marqué comme lu',
        });
        fetchMessages();
      }
    } catch {
      toast({
        title: 'Erreur',
        description: 'Impossible de marquer le message',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/messages/${deletingId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast({
          title: 'Message supprimé',
          description: 'Le message a été supprimé',
        });
        setDeleteDialogOpen(false);
        setDeletingId(null);
        fetchMessages();
      } else {
        toast({
          title: 'Erreur',
          description: 'Impossible de supprimer le message',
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
      setDeleting(false);
    }
  };

  const confirmDelete = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#5C3D2E]" style={{ fontFamily: 'var(--font-playfair)' }}>
            Messages
          </h1>
          <p className="text-[#8B6F5E] mt-1">
            Messages reçus via le formulaire de contact
          </p>
        </div>
        {unreadCount > 0 && (
          <Badge className="bg-[#E8751A] text-white px-3 py-1 text-sm">
            {unreadCount} non lu{unreadCount > 1 ? 's' : ''}
          </Badge>
        )}
      </div>

      {/* Messages List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      ) : messages.length === 0 ? (
        <Card className="border-[#E8D5C0]">
          <CardContent className="py-12 text-center">
            <Mail className="h-12 w-12 text-[#C4A882] mx-auto mb-3" />
            <p className="text-[#8B6F5E]">Aucun message pour le moment</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <Card
              key={msg.id}
              className={`border-[#E8D5C0] transition-all duration-200 ${
                !msg.isRead
                  ? 'border-l-4 border-l-[#E8751A] bg-[#E8751A]/5'
                  : 'bg-white'
              }`}
            >
              <CardContent className="p-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <User className="h-4 w-4 text-[#8B6F5E] shrink-0" />
                    <span className="font-semibold text-[#5C3D2E] text-sm">
                      {msg.name}
                    </span>
                    {!msg.isRead && (
                      <Badge className="bg-[#E8751A] text-white text-[10px] px-1.5 py-0">
                        Nouveau
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-[#8B6F5E] whitespace-nowrap">
                    {new Date(msg.createdAt).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                {/* Contact Info */}
                <div className="flex items-center gap-4 mb-3 text-xs text-[#8B6F5E]">
                  <span className="flex items-center gap-1">
                    <MailIcon className="h-3 w-3" />
                    {msg.email}
                  </span>
                  {msg.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {msg.phone}
                    </span>
                  )}
                </div>

                {/* Message */}
                <div className="bg-[#F5E6D0]/50 rounded-md p-3 mb-3">
                  <p className="text-sm text-[#5C3D2E] whitespace-pre-wrap">
                    {msg.message}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {!msg.isRead && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => markAsRead(msg.id)}
                      className="border-[#E8D5C0] text-[#5C3D2E] hover:bg-[#F5E6D0] h-8"
                    >
                      <Eye className="h-3.5 w-3.5 mr-1" />
                      Marquer comme lu
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => confirmDelete(msg.id)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 h-8"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Supprimer
                  </Button>
                  {msg.isRead && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 text-[10px] ml-auto">
                      Lu
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#5C3D2E]">
              Supprimer ce message ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce message ? Cette action est
              irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#E8D5C0]">
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {deleting ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
