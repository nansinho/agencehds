import { useState } from "react";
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
import { Plus, Trash2, Pencil, Package, Clock, Wrench } from "lucide-react";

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
                    <TableRow key={offer.id}>
                      <TableCell className="font-medium">{offer.name}</TableCell>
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
                    <TableRow key={offer.id}>
                      <TableCell className="font-medium">{offer.name}</TableCell>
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
                    <TableRow key={pkg.id}>
                      <TableCell className="font-medium">{pkg.name}</TableCell>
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
  const [formData, setFormData] = useState<any>({});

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Modifier" : "Créer"} une offre</DialogTitle>
          <DialogDescription>
            Remplissez les informations de l'offre
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Pour modifier une offre, utilisez directement le backend ou contactez le support.
          </p>
          <Button onClick={onClose} variant="outline" className="w-full">
            Fermer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminOffers;
