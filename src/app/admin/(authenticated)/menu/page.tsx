'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Plus,
  Pencil,
  Trash2,
  Utensils,
  Star,
  Eye,
  EyeOff,
} from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  isAvailable: boolean;
  isFeatured: boolean;
  imageUrl: string | null;
  order: number;
}

const CATEGORIES = [
  { value: 'menu-du-jour', label: 'Menu du Jour' },
  { value: 'burkinabe', label: 'Spécialités Burkinabè' },
  { value: 'africaine', label: 'Spécialités Africaines' },
];

const CATEGORY_COLORS: Record<string, string> = {
  'menu-du-jour': 'bg-amber-100 text-amber-800',
  'burkinabe': 'bg-green-100 text-green-800',
  'africaine': 'bg-orange-100 text-orange-800',
};

const defaultFormData = {
  name: '',
  description: '',
  price: '',
  category: 'burkinabe',
  isAvailable: true,
  isFeatured: false,
  imageUrl: '',
  order: '0',
};

export default function AdminMenuPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Form data
  const [formData, setFormData] = useState(defaultFormData);

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/menu');
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } catch {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger le menu',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const openAddDialog = (category?: string) => {
    setEditingItem(null);
    setFormData({
      ...defaultFormData,
      category: category || 'burkinabe',
    });
    setEditDialogOpen(true);
  };

  const openEditDialog = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      category: item.category,
      isAvailable: item.isAvailable,
      isFeatured: item.isFeatured,
      imageUrl: item.imageUrl || '',
      order: String(item.order),
    });
    setEditDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.price || !formData.category) {
      toast({
        title: 'Erreur',
        description: 'Nom, prix et catégorie sont requis',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parseInt(formData.price),
        category: formData.category,
        isAvailable: formData.isAvailable,
        isFeatured: formData.isFeatured,
        imageUrl: formData.imageUrl.trim() || null,
        order: parseInt(formData.order) || 0,
      };

      let res: Response;
      if (editingItem) {
        res = await fetch(`/api/admin/menu/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/admin/menu', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast({
          title: editingItem ? 'Plat modifié' : 'Plat ajouté',
          description: editingItem
            ? `"${formData.name}" a été mis à jour`
            : `"${formData.name}" a été ajouté au menu`,
        });
        setEditDialogOpen(false);
        fetchItems();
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
    if (!deletingItem) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/menu/${deletingItem.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast({
          title: 'Plat supprimé',
          description: `"${deletingItem.name}" a été retiré du menu`,
        });
        setDeleteDialogOpen(false);
        setDeletingItem(null);
        fetchItems();
      } else {
        toast({
          title: 'Erreur',
          description: 'Impossible de supprimer ce plat',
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

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      if (res.ok) {
        toast({
          title: item.isAvailable ? 'Plat masqué' : 'Plat visible',
          description: `"${item.name}" est ${item.isAvailable ? 'maintenant indisponible' : 'maintenant disponible'}`,
        });
        fetchItems();
      }
    } catch {
      toast({ title: 'Erreur', description: 'Impossible de modifier', variant: 'destructive' });
    }
  };

  const toggleFeatured = async (item: MenuItem) => {
    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !item.isFeatured }),
      });
      if (res.ok) {
        toast({
          title: item.isFeatured ? 'Retiré des vedettes' : 'Mis en vedette',
          description: `"${item.name}" ${item.isFeatured ? "n'est plus en vedette" : 'est maintenant en vedette'}`,
        });
        fetchItems();
      }
    } catch {
      toast({ title: 'Erreur', description: 'Impossible de modifier', variant: 'destructive' });
    }
  };

  const getItemsByCategory = (category: string) =>
    items.filter((item) => item.category === category).sort((a, b) => a.order - b.order);

  const MenuCategorySection = ({
    category,
    title,
    icon,
  }: {
    category: string;
    title: string;
    icon: React.ReactNode;
  }) => {
    const categoryItems = getItemsByCategory(category);

    return (
      <Card className="border-[#E8D5C0]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {icon}
              <CardTitle className="text-lg text-[#5C3D2E]">{title}</CardTitle>
              <Badge variant="secondary" className="bg-[#F5E6D0] text-[#5C3D2E]">
                {categoryItems.length}
              </Badge>
            </div>
            <Button
              onClick={() => openAddDialog(category)}
              size="sm"
              className="bg-[#E8751A] hover:bg-[#D06815] text-white"
            >
              <Plus className="h-4 w-4 mr-1" />
              Ajouter
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : categoryItems.length === 0 ? (
            <p className="text-[#8B6F5E] text-sm text-center py-6">
              Aucun plat dans cette catégorie
            </p>
          ) : (
            <div className="space-y-2">
              {categoryItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border border-[#E8D5C0] p-3 hover:bg-[#F5E6D0]/50 transition-colors"
                >
                  {/* Image thumbnail */}
                  <div className="h-12 w-12 rounded-md bg-[#F5E6D0] flex items-center justify-center overflow-hidden shrink-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Utensils className="h-5 w-5 text-[#8B6F5E]" />
                    )}
                  </div>

                  {/* Item info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm text-[#5C3D2E] truncate">
                        {item.name}
                      </span>
                      {item.isFeatured && (
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                      )}
                      {!item.isAvailable && (
                        <Badge variant="secondary" className="bg-red-100 text-red-600 text-[10px]">
                          Indisponible
                        </Badge>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-[#8B6F5E] line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    )}
                    <p className="text-sm font-semibold text-[#E8751A] mt-0.5">
                      {item.price.toLocaleString('fr-FR')} FCFA
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-[#8B6F5E] hover:text-[#5C3D2E]"
                      onClick={() => toggleAvailability(item)}
                      title={item.isAvailable ? 'Rendre indisponible' : 'Rendre disponible'}
                    >
                      {item.isAvailable ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-amber-500 hover:text-amber-600"
                      onClick={() => toggleFeatured(item)}
                      title={item.isFeatured ? 'Retirer des vedettes' : 'Mettre en vedette'}
                    >
                      <Star className={`h-4 w-4 ${item.isFeatured ? 'fill-amber-500' : ''}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-[#8B6F5E] hover:text-[#E8751A]"
                      onClick={() => openEditDialog(item)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-[#8B6F5E] hover:text-red-500"
                      onClick={() => {
                        setDeletingItem(item);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#5C3D2E]" style={{ fontFamily: 'var(--font-playfair)' }}>
            Gestion du Menu
          </h1>
          <p className="text-[#8B6F5E] mt-1">
            Gérez les plats, les prix et la disponibilité
          </p>
        </div>
        <Button
          onClick={() => openAddDialog()}
          className="bg-[#E8751A] hover:bg-[#D06815] text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un plat
        </Button>
      </div>

      {/* Category Sections */}
      <div className="space-y-6">
        <MenuCategorySection
          category="menu-du-jour"
          title="Menu du Jour"
          icon={<div className="h-6 w-6 rounded bg-amber-100 flex items-center justify-center"><Utensils className="h-3.5 w-3.5 text-amber-700" /></div>}
        />
        <MenuCategorySection
          category="burkinabe"
          title="Spécialités Burkinabè"
          icon={<div className="h-6 w-6 rounded bg-green-100 flex items-center justify-center"><Utensils className="h-3.5 w-3.5 text-green-700" /></div>}
        />
        <MenuCategorySection
          category="africaine"
          title="Spécialités Africaines"
          icon={<div className="h-6 w-6 rounded bg-orange-100 flex items-center justify-center"><Utensils className="h-3.5 w-3.5 text-orange-700" /></div>}
        />
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-[#5C3D2E]">
              {editingItem ? 'Modifier le plat' : 'Ajouter un plat'}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? 'Modifiez les informations du plat ci-dessous'
                : 'Remplissez les informations du nouveau plat'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-[#5C3D2E]">
                Nom du plat <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Riz gras"
                className="border-[#E8D5C0] focus:border-[#E8751A]"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-[#5C3D2E]">
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Description du plat..."
                rows={3}
                className="border-[#E8D5C0] focus:border-[#E8751A]"
              />
            </div>

            {/* Price + Category */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price" className="text-[#5C3D2E]">
                  Prix (FCFA) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="2500"
                  className="border-[#E8D5C0] focus:border-[#E8751A]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category" className="text-[#5C3D2E]">
                  Catégorie <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger className="border-[#E8D5C0] w-full">
                    <SelectValue placeholder="Choisir..." />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="imageUrl" className="text-[#5C3D2E]">
                URL de l&apos;image
              </Label>
              <Input
                id="imageUrl"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://exemple.com/image.jpg"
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

            <Separator className="bg-[#E8D5C0]" />

            {/* Toggles */}
            <div className="flex items-center justify-between">
              <Label htmlFor="isAvailable" className="text-[#5C3D2E]">
                Disponible
              </Label>
              <Switch
                id="isAvailable"
                checked={formData.isAvailable}
                onCheckedChange={(checked) => setFormData({ ...formData, isAvailable: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="isFeatured" className="text-[#5C3D2E]">
                En vedette
              </Label>
              <Switch
                id="isFeatured"
                checked={formData.isFeatured}
                onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
              />
            </div>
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
              disabled={saving || !formData.name.trim() || !formData.price}
              className="bg-[#E8751A] hover:bg-[#D06815] text-white"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Enregistrement...
                </span>
              ) : editingItem ? (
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
              Supprimer ce plat ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer <strong>&quot;{deletingItem?.name}&quot;</strong> ?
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
