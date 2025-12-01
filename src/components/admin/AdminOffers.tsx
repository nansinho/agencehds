import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, Package, Clock, Wrench, Star } from "lucide-react";

const AdminOffers = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("standard");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [currentType, setCurrentType] = useState<"standard" | "maintenance" | "hourly">("standard");

  // Fetch offers
  const { data: offers } = useQuery({
    queryKey: ["admin-offers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("offers").select("*").order("display_order");
      if (error) throw error;
      return data;
    },
  });

  const { data: maintenanceOffers } = useQuery({
    queryKey: ["admin-maintenance-offers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("maintenance_offers").select("*").order("display_order");
      if (error) throw error;
      return data;
    },
  });

  const { data: hourlyPackages } = useQuery({
    queryKey: ["admin-hourly-packages"],
    queryFn: async () => {
      const { data, error } = await supabase.from("hourly_packages").select("*").order("display_order");
      if (error) throw error;
      return data;
    },
  });

  // Delete mutations
  const deleteOffer = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("offers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-offers"] });
      toast.success("Offre supprimée");
    },
  });

  const deleteMaintenance = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("maintenance_offers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-maintenance-offers"] });
      toast.success("Offre maintenance supprimée");
    },
  });

  const deleteHourly = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("hourly_packages").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-hourly-packages"] });
      toast.success("Package horaire supprimé");
    },
  });

  // Toggle featured/popular
  const toggleFeatured = useMutation({
    mutationFn: async ({ type, id, currentValue }: { type: string; id: string; currentValue: boolean }) => {
      const table = type === "standard" ? "offers" : type === "maintenance" ? "maintenance_offers" : "hourly_packages";
      const field = type === "standard" ? "recommended" : "popular";
      
      const { error } = await supabase.from(table).update({ [field]: !currentValue }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      const queryKey = variables.type === "standard" ? "admin-offers" : variables.type === "maintenance" ? "admin-maintenance-offers" : "admin-hourly-packages";
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.success("Offre mise à jour");
    },
  });

  const handleDelete = (type: string, id: string) => {
    if (!confirm("Supprimer cette offre ?")) return;
    
    if (type === "standard") deleteOffer.mutate(id);
    else if (type === "maintenance") deleteMaintenance.mutate(id);
    else deleteHourly.mutate(id);
  };

  const openDialog = (type: "standard" | "maintenance" | "hourly", item?: any) => {
    setCurrentType(type);
    setEditingItem(item || null);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Offres</h1>
          <p className="text-muted-foreground">Gérez toutes vos offres commerciales</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="standard">
            <Package className="w-4 h-4 mr-2" />
            Offres Standard
          </TabsTrigger>
          <TabsTrigger value="maintenance">
            <Wrench className="w-4 h-4 mr-2" />
            Maintenance
          </TabsTrigger>
          <TabsTrigger value="hourly">
            <Clock className="w-4 h-4 mr-2" />
            Packages Horaires
          </TabsTrigger>
        </TabsList>

        <TabsContent value="standard" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => openDialog("standard")}>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle Offre
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Offres Standard</CardTitle>
              <CardDescription>Sites vitrines, e-commerce, applications</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>Prix Setup</TableHead>
                    <TableHead>Prix Mensuel</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {offers?.map((offer) => (
                    <TableRow key={offer.id} className="group">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {offer.name}
                          {offer.recommended && (
                            <Star className="w-4 h-4 fill-primary text-primary" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{offer.category}</Badge>
                      </TableCell>
                      <TableCell>{offer.setup_price}€</TableCell>
                      <TableCell>{offer.monthly_price}€/mois</TableCell>
                      <TableCell>
                        <Badge variant={offer.is_active ? "default" : "secondary"}>
                          {offer.is_active ? "Actif" : "Inactif"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => toggleFeatured.mutate({ type: "standard", id: offer.id, currentValue: offer.recommended || false })}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Mettre en avant"
                          >
                            <Star className={`w-4 h-4 ${offer.recommended ? "fill-primary text-primary" : ""}`} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => openDialog("standard", offer)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete("standard", offer.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => openDialog("maintenance")}>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle Offre Maintenance
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Offres de Maintenance</CardTitle>
              <CardDescription>Contrats de maintenance mensuels</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Prix/mois</TableHead>
                    <TableHead>Prix 6 mois</TableHead>
                    <TableHead>Prix 12 mois</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {maintenanceOffers?.map((offer) => (
                    <TableRow key={offer.id} className="group">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {offer.name}
                          {offer.popular && (
                            <Star className="w-4 h-4 fill-primary text-primary" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{offer.monthly_price}€</TableCell>
                      <TableCell>{offer.monthly_price_6_months}€</TableCell>
                      <TableCell>{offer.monthly_price_12_months}€</TableCell>
                      <TableCell>
                        <Badge variant={offer.is_active ? "default" : "secondary"}>
                          {offer.is_active ? "Actif" : "Inactif"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => toggleFeatured.mutate({ type: "maintenance", id: offer.id, currentValue: offer.popular || false })}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Mettre en avant"
                          >
                            <Star className={`w-4 h-4 ${offer.popular ? "fill-primary text-primary" : ""}`} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => openDialog("maintenance", offer)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete("maintenance", offer.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hourly" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => openDialog("hourly")}>
              <Plus className="w-4 h-4 mr-2" />
              Nouveau Package
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Packages Horaires</CardTitle>
              <CardDescription>Forfaits d'heures de développement</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Heures</TableHead>
                    <TableHead>Prix/heure</TableHead>
                    <TableHead>Prix Total</TableHead>
                    <TableHead>Validité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {hourlyPackages?.map((pkg) => (
                    <TableRow key={pkg.id} className="group">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {pkg.name}
                          {pkg.popular && (
                            <Star className="w-4 h-4 fill-primary text-primary" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{pkg.hours}h</TableCell>
                      <TableCell>{pkg.price_per_hour}€</TableCell>
                      <TableCell className="font-semibold">{pkg.total_price}€</TableCell>
                      <TableCell>{pkg.validity}</TableCell>
                      <TableCell>
                        <Badge variant={pkg.is_active ? "default" : "secondary"}>
                          {pkg.is_active ? "Actif" : "Inactif"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => toggleFeatured.mutate({ type: "hourly", id: pkg.id, currentValue: pkg.popular || false })}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Mettre en avant"
                          >
                            <Star className={`w-4 h-4 ${pkg.popular ? "fill-primary text-primary" : ""}`} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => openDialog("hourly", pkg)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete("hourly", pkg.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <OfferDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        type={currentType}
        item={editingItem}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: [`admin-${currentType === "standard" ? "offers" : currentType === "maintenance" ? "maintenance-offers" : "hourly-packages"}`] });
          setIsDialogOpen(false);
          setEditingItem(null);
        }}
      />
    </div>
  );
};

// Dialog pour créer/éditer une offre
const OfferDialog = ({ isOpen, onClose, type, item, onSuccess }: any) => {
  const [formData, setFormData] = useState<any>({
    name: "",
    description: "",
    is_active: true,
    features: [],
  });
  const [newFeature, setNewFeature] = useState("");

  // Mettre à jour formData quand item change
  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      setFormData({
        name: "",
        description: "",
        is_active: true,
        features: [],
      });
    }
  }, [item]);

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const table = type === "standard" ? "offers" : type === "maintenance" ? "maintenance_offers" : "hourly_packages";
      
      if (item) {
        const { error } = await supabase.from(table).update(data).eq("id", item.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from(table).insert([data]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(item ? "Offre mise à jour" : "Offre créée");
      onSuccess();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData({
        ...formData,
        features: [...(formData.features || []), newFeature.trim()],
      });
      setNewFeature("");
    }
  };

  const removeFeature = (index: number) => {
    setFormData({
      ...formData,
      features: formData.features.filter((_: any, i: number) => i !== index),
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Modifier" : "Créer"} une offre</DialogTitle>
          <DialogDescription>
            {type === "standard" && "Offre standard (site vitrine, e-commerce, etc.)"}
            {type === "maintenance" && "Offre de maintenance mensuelle"}
            {type === "hourly" && "Package horaire"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Champs communs */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nom de l'offre *</Label>
              <Input
                id="name"
                value={formData.name || ""}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                required
              />
            </div>

            {type === "standard" && (
              <>
                <div>
                  <Label htmlFor="category">Catégorie *</Label>
                  <Input
                    id="category"
                    value={formData.category || ""}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="IA, WordPress, Réservation, etc."
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="setup_price">Prix d'installation (€) *</Label>
                    <Input
                      id="setup_price"
                      type="number"
                      value={formData.setup_price || ""}
                      onChange={(e) => setFormData({ ...formData, setup_price: parseFloat(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="monthly_price">Prix mensuel (€) *</Label>
                    <Input
                      id="monthly_price"
                      type="number"
                      value={formData.monthly_price || ""}
                      onChange={(e) => setFormData({ ...formData, monthly_price: parseFloat(e.target.value) })}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {type === "maintenance" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="monthly_price">Prix mensuel (€) *</Label>
                  <Input
                    id="monthly_price"
                    type="number"
                    value={formData.monthly_price || ""}
                    onChange={(e) => setFormData({ ...formData, monthly_price: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="monthly_price_6_months">Prix 6 mois (€) *</Label>
                  <Input
                    id="monthly_price_6_months"
                    type="number"
                    value={formData.monthly_price_6_months || ""}
                    onChange={(e) => setFormData({ ...formData, monthly_price_6_months: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="monthly_price_12_months">Prix 12 mois (€) *</Label>
                  <Input
                    id="monthly_price_12_months"
                    type="number"
                    value={formData.monthly_price_12_months || ""}
                    onChange={(e) => setFormData({ ...formData, monthly_price_12_months: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="monthly_price_24_months">Prix 24 mois (€)</Label>
                  <Input
                    id="monthly_price_24_months"
                    type="number"
                    value={formData.monthly_price_24_months || ""}
                    onChange={(e) => setFormData({ ...formData, monthly_price_24_months: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
            )}

            {type === "hourly" && (
              <>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="hours">Nombre d'heures *</Label>
                    <Input
                      id="hours"
                      type="number"
                      value={formData.hours || ""}
                      onChange={(e) => setFormData({ ...formData, hours: parseFloat(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="price_per_hour">Prix/heure (€) *</Label>
                    <Input
                      id="price_per_hour"
                      type="number"
                      value={formData.price_per_hour || ""}
                      onChange={(e) => setFormData({ ...formData, price_per_hour: parseFloat(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="total_price">Prix total (€) *</Label>
                    <Input
                      id="total_price"
                      type="number"
                      value={formData.total_price || ""}
                      onChange={(e) => setFormData({ ...formData, total_price: parseFloat(e.target.value) })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="validity">Validité *</Label>
                    <Input
                      id="validity"
                      value={formData.validity || ""}
                      onChange={(e) => setFormData({ ...formData, validity: e.target.value })}
                      placeholder="ex: 6 mois"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="discount">Réduction (%) *</Label>
                    <Input
                      id="discount"
                      type="number"
                      value={formData.discount || 0}
                      onChange={(e) => setFormData({ ...formData, discount: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Fonctionnalités */}
            <div>
              <Label>Fonctionnalités</Label>
              <div className="space-y-2 mt-2">
                {(formData.features || []).map((feature: string, index: number) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input value={feature} disabled className="flex-1" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFeature(index)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    placeholder="Ajouter une fonctionnalité..."
                    onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addFeature())}
                  />
                  <Button type="button" onClick={addFeature} size="sm">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="is_active">Offre active</Label>
              <Switch
                id="is_active"
                checked={formData.is_active ?? true}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={mutation.isPending} className="flex-1">
              {mutation.isPending ? "Enregistrement..." : item ? "Mettre à jour" : "Créer"}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AdminOffers;
