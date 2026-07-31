'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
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
import { Plus, Pencil, Trash2, Image as ImageIcon, Eye, EyeOff } from 'lucide-react';

interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  order: number;
  isActive: boolean;
}

const defaultFormData = {
  src: '',
  alt: '',
  order: '0',
  isActive: true,
};

export default function AdminGalleryPage() {
  const { toast } = useToast();
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null);
  const [deletingImage, setDeletingImage] = useState<GalleryImage | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Form data
  const [formData, setFormData] = useState(defaultFormData);

  const fetchImages = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/gallery');
      if (res.ok) {
        const data = await res.json();
        setImages(data.images || []);
      }
    } catch {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger la galerie',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const openAddDialog = () => {
    setEditingImage(null);
    setFormData(defaultFormData);
    setEditDialogOpen(true);
  };

  const openEditDialog = (image: GalleryImage) => {
    setEditingImage(image);
    setFormData({
      src: image.src,
      alt: image.alt,
      order: String(image.order),
      isActive: image.isActive,
    });
    setEditDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.src.trim() || !formData.alt.trim()) {
      toast({
        title: 'Erreur',
        description: "L'URL et la description sont requises",
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        src: formData.src.trim(),
        alt: formData.alt.trim(),
        order: parseInt(formData.order) || 0,
        isActive: formData.isActive,
      };

      let res: Response;
      if (editingImage) {
        res = await fetch(`/api/admin/gallery/${editingImage.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/admin/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast({
          title: editingImage ? 'Image modifiée' : 'Image ajoutée',
          description: editingImage
            ? "L'image a été mise à jour"
            : "La nouvelle image a été ajoutée",
        });
        setEditDialogOpen(false);
        fetchImages();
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

  const handleDelete = async () => {
    if (!deletingImage) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/gallery/${deletingImage.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast({
          title: 'Image supprimée',
          description: "L'image a été retirée de la galerie",
        });
        setDeleteDialogOpen(false);
        setDeletingImage(null);
        fetchImages();
      } else {
        toast({
          title: 'Erreur',
          description: "Impossible de supprimer l'image",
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

  const toggleActive = async (image: GalleryImage) => {
    try {
      const res = await fetch(`/api/admin/gallery/${image.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !image.isActive }),
      });
      if (res.ok) {
        toast({
          title: image.isActive ? 'Image masquée' : 'Image visible',
          description: `L'image est ${image.isActive ? 'maintenant inactive' : 'maintenant active'}`,
        });
        fetchImages();
      }
    } catch {
      toast({ title: 'Erreur', description: 'Impossible de modifier', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#5C3D2E]" style={{ fontFamily: 'var(--font-playfair)' }}>
            Galerie
          </h1>
          <p className="text-[#8B6F5E] mt-1">
            Gérez les images de la galerie du restaurant
          </p>
        </div>
        <Button
          onClick={openAddDialog}
          className="bg-[#E8751A] hover:bg-[#D06815] text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter une image
        </Button>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-lg" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <Card className="border-[#E8D5C0]">
          <CardContent className="py-12 text-center">
            <ImageIcon className="h-12 w-12 text-[#C4A882] mx-auto mb-3" />
            <p className="text-[#8B6F5E]">Aucune image dans la galerie</p>
            <Button
              onClick={openAddDialog}
              className="mt-4 bg-[#E8751A] hover:bg-[#D06815] text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter la première image
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images
            .sort((a, b) => a.order - b.order)
            .map((image) => (
              <Card
                key={image.id}
                className={`border-[#E8D5C0] overflow-hidden ${
                  !image.isActive ? 'opacity-60' : ''
                }`}
              >
                {/* Image Thumbnail */}
                <div className="aspect-video bg-[#F5E6D0] relative overflow-hidden">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '';
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  {!image.isActive && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <Badge variant="secondary" className="bg-red-500 text-white">
                        Inactive
                      </Badge>
                    </div>
                  )}
                </div>

                {/* Image Info + Actions */}
                <CardContent className="p-3">
                  <p className="text-sm font-medium text-[#5C3D2E] truncate">
                    {image.alt}
                  </p>
                  <p className="text-xs text-[#8B6F5E] truncate mt-0.5">
                    {image.src}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-[#8B6F5E] hover:text-[#5C3D2E]"
                      onClick={() => toggleActive(image)}
                      title={image.isActive ? 'Désactiver' : 'Activer'}
                    >
                      {image.isActive ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-[#8B6F5E] hover:text-[#E8751A]"
                      onClick={() => openEditDialog(image)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-[#8B6F5E] hover:text-red-500"
                      onClick={() => {
                        setDeletingImage(image);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    <span className="ml-auto text-xs text-[#8B6F5E]">
                      Ordre: {image.order}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#5C3D2E]">
              {editingImage ? "Modifier l'image" : 'Ajouter une image'}
            </DialogTitle>
            <DialogDescription>
              {editingImage
                ? "Modifiez les informations de l'image"
                : 'Ajoutez une nouvelle image à la galerie'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="src" className="text-[#5C3D2E]">
                URL de l&apos;image <span className="text-red-500">*</span>
              </Label>
              <Input
                id="src"
                value={formData.src}
                onChange={(e) => setFormData({ ...formData, src: e.target.value })}
                placeholder="https://exemple.com/image.jpg"
                className="border-[#E8D5C0] focus:border-[#E8751A]"
              />
            </div>

            {/* Alt text */}
            <div className="space-y-2">
              <Label htmlFor="alt" className="text-[#5C3D2E]">
                Description (alt) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="alt"
                value={formData.alt}
                onChange={(e) => setFormData({ ...formData, alt: e.target.value })}
                placeholder="Description de l'image"
                className="border-[#E8D5C0] focus:border-[#E8751A]"
              />
            </div>

            {/* Order */}
            <div className="space-y-2">
              <Label htmlFor="order" className="text-[#5C3D2E]">
                Ordre d&apos;affichage
              </Label>
              <Input
                id="order"
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                placeholder="0"
                className="border-[#E8D5C0] focus:border-[#E8751A]"
              />
            </div>

            {/* Active toggle */}
            <div className="flex items-center justify-between">
              <Label htmlFor="isActive" className="text-[#5C3D2E]">
                Actif
              </Label>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
            </div>

            {/* Image Preview */}
            {formData.src && (
              <div className="space-y-2">
                <Label className="text-[#5C3D2E]">Aperçu</Label>
                <div className="aspect-video rounded-lg bg-[#F5E6D0] overflow-hidden border border-[#E8D5C0]">
                  <img
                    src={formData.src}
                    alt={formData.alt}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              className="border-[#E8D5C0]"
            >
              Annuler
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.src.trim() || !formData.alt.trim()}
              className="bg-[#E8751A] hover:bg-[#D06815] text-white"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Enregistrement...
                </span>
              ) : editingImage ? (
                'Enregistrer'
              ) : (
                'Ajouter'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#5C3D2E]">
              Supprimer cette image ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer <strong>&quot;{deletingImage?.alt}&quot;</strong> ?
              Cette action est irréversible.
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
