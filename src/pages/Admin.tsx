import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, LogOut, Settings, Eye } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdminProjects from "@/components/admin/AdminProjects";

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  customer_company: string | null;
  offer_type: string;
  setup_price: number;
  monthly_price: number;
  total_first_payment: number;
  status: string;
  payment_status: string;
  created_at: string;
  options: any;
}

interface ApiConfig {
  id: string;
  service_name: string;
  is_active: boolean;
  config_data: any;
}

interface ClientAccess {
  id: string;
  user_id: string;
  granted_at: string;
}

interface ProjectUpdate {
  id: string;
  title: string;
  description: string;
  status: string;
  created_at: string;
}

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [apiConfigs, setApiConfigs] = useState<ApiConfig[]>([]);
  const [newApiConfig, setNewApiConfig] = useState({ service_name: "", api_key: "" });
  const [clientAccess, setClientAccess] = useState<ClientAccess[]>([]);
  const [newClientEmail, setNewClientEmail] = useState("");
  const [projectUpdates, setProjectUpdates] = useState<ProjectUpdate[]>([]);
  const [newUpdate, setNewUpdate] = useState({ title: "", description: "", status: "info" });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    } else if (!authLoading && user && !isAdmin) {
      toast.error("Accès refusé : vous n'êtes pas administrateur");
      navigate("/");
    }
  }, [authLoading, user, isAdmin, navigate]);

  useEffect(() => {
    if (user && isAdmin) {
      fetchOrders();
    }
  }, [user, isAdmin]);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      toast.error("Erreur lors du chargement des commandes");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchApiConfigs = async (orderId: string) => {
    try {
      const { data, error } = await supabase
        .from("client_api_configs")
        .select("*")
        .eq("order_id", orderId);

      if (error) throw error;
      setApiConfigs(data || []);
    } catch (error: any) {
      toast.error("Erreur lors du chargement des configurations API");
      console.error(error);
    }
  };

  const fetchClientAccess = async (orderId: string) => {
    try {
      const { data, error } = await supabase
        .from("client_access")
        .select("*")
        .eq("order_id", orderId);

      if (error) throw error;
      setClientAccess(data || []);
    } catch (error: any) {
      console.error(error);
    }
  };

  const fetchProjectUpdates = async (orderId: string) => {
    try {
      const { data, error } = await supabase
        .from("project_updates")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProjectUpdates(data || []);
    } catch (error: any) {
      console.error(error);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId);

      if (error) throw error;
      toast.success("Statut mis à jour");
      fetchOrders();
    } catch (error: any) {
      toast.error("Erreur lors de la mise à jour");
      console.error(error);
    }
  };

  const addApiConfig = async () => {
    if (!selectedOrder || !newApiConfig.service_name) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    try {
      const { error } = await supabase
        .from("client_api_configs")
        .insert({
          order_id: selectedOrder.id,
          service_name: newApiConfig.service_name,
          api_key_encrypted: newApiConfig.api_key,
          is_active: true,
        });

      if (error) throw error;
      toast.success("Configuration API ajoutée");
      setNewApiConfig({ service_name: "", api_key: "" });
      fetchApiConfigs(selectedOrder.id);
    } catch (error: any) {
      toast.error("Erreur lors de l'ajout");
      console.error(error);
    }
  };

  const addClientAccess = async () => {
    if (!selectedOrder || !newClientEmail) {
      toast.error("Veuillez entrer un email");
      return;
    }

    try {
      // First, check if user exists
      const { data: userData, error: userError } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", newClientEmail)
        .maybeSingle();

      if (userError) throw userError;

      if (!userData) {
        toast.error("Aucun utilisateur trouvé avec cet email. Le client doit d'abord créer un compte.");
        return;
      }

      const { error } = await supabase
        .from("client_access")
        .insert({
          order_id: selectedOrder.id,
          user_id: userData.id,
        });

      if (error) throw error;
      toast.success("Accès client créé");
      setNewClientEmail("");
      fetchClientAccess(selectedOrder.id);
    } catch (error: any) {
      toast.error("Erreur lors de l'ajout");
      console.error(error);
    }
  };

  const addProjectUpdate = async () => {
    if (!selectedOrder || !newUpdate.title || !newUpdate.description) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    try {
      const { error } = await supabase
        .from("project_updates")
        .insert({
          order_id: selectedOrder.id,
          title: newUpdate.title,
          description: newUpdate.description,
          status: newUpdate.status,
          created_by: user?.id,
        });

      if (error) throw error;
      toast.success("Mise à jour ajoutée");
      setNewUpdate({ title: "", description: "", status: "info" });
      fetchProjectUpdates(selectedOrder.id);
    } catch (error: any) {
      toast.error("Erreur lors de l'ajout");
      console.error(error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Dashboard Admin</h1>
              <p className="text-muted-foreground">Gérez toutes les commandes et configurations</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate("/")}>
                <Eye className="mr-2 h-4 w-4" />
                Voir le site
              </Button>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Déconnexion
              </Button>
            </div>
          </div>

          {/* Projects Management */}
          <div className="mb-8">
            <AdminProjects />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Commandes</CardTitle>
              <CardDescription>Liste de toutes les commandes clients</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Offre</TableHead>
                    <TableHead>Prix mensuel</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.customer_name}</TableCell>
                      <TableCell>{order.customer_email}</TableCell>
                      <TableCell>{order.offer_type}</TableCell>
                      <TableCell>{order.monthly_price}€/mois</TableCell>
                      <TableCell>
                        <Badge variant={order.status === "pending" ? "secondary" : "default"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedOrder(order);
                                fetchApiConfigs(order.id);
                                fetchClientAccess(order.id);
                                fetchProjectUpdates(order.id);
                              }}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Détails
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Détails de la commande</DialogTitle>
                              <DialogDescription>
                                Gérez les configurations et le statut
                              </DialogDescription>
                            </DialogHeader>
                            
                            {selectedOrder && (
                              <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label>Client</Label>
                                    <p className="font-medium">{selectedOrder.customer_name}</p>
                                  </div>
                                  <div>
                                    <Label>Email</Label>
                                    <p>{selectedOrder.customer_email}</p>
                                  </div>
                                  <div>
                                    <Label>Téléphone</Label>
                                    <p>{selectedOrder.customer_phone || "N/A"}</p>
                                  </div>
                                  <div>
                                    <Label>Entreprise</Label>
                                    <p>{selectedOrder.customer_company || "N/A"}</p>
                                  </div>
                                </div>

                                <div>
                                  <Label>Statut</Label>
                                  <Select
                                    defaultValue={selectedOrder.status}
                                    onValueChange={(value) => updateOrderStatus(selectedOrder.id, value)}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">En attente</SelectItem>
                                      <SelectItem value="in_progress">En cours</SelectItem>
                                      <SelectItem value="completed">Terminé</SelectItem>
                                      <SelectItem value="cancelled">Annulé</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div>
                                  <h3 className="font-semibold mb-2">Options sélectionnées</h3>
                                  {selectedOrder.options && Array.isArray(selectedOrder.options) ? (
                                    <div className="space-y-2">
                                      {selectedOrder.options.map((opt: any, idx: number) => (
                                        <div key={idx} className="p-2 bg-muted rounded">
                                          <p className="font-medium">{opt.name}</p>
                                          <p className="text-sm text-muted-foreground">
                                            Setup: {opt.setupPrice}€ | Mensuel: {opt.monthlyPrice}€
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-muted-foreground">Aucune option</p>
                                  )}
                                </div>

                                <div>
                                  <h3 className="font-semibold mb-3">Configurations API</h3>
                                  <div className="space-y-2 mb-4">
                                    {apiConfigs.map((config) => (
                                      <div key={config.id} className="p-3 bg-muted rounded flex items-center justify-between">
                                        <div>
                                          <p className="font-medium">{config.service_name}</p>
                                          <Badge variant={config.is_active ? "default" : "secondary"}>
                                            {config.is_active ? "Actif" : "Inactif"}
                                          </Badge>
                                        </div>
                                        <Settings className="h-4 w-4" />
                                      </div>
                                    ))}
                                  </div>

                                  <div className="space-y-3 pt-3 border-t">
                                    <Label>Ajouter une configuration API</Label>
                                    <Input
                                      placeholder="Nom du service (ex: OpenAI, Stripe)"
                                      value={newApiConfig.service_name}
                                      onChange={(e) =>
                                        setNewApiConfig({ ...newApiConfig, service_name: e.target.value })
                                      }
                                    />
                                    <Input
                                      placeholder="Clé API"
                                      type="password"
                                      value={newApiConfig.api_key}
                                      onChange={(e) =>
                                        setNewApiConfig({ ...newApiConfig, api_key: e.target.value })
                                      }
                                    />
                                    <Button onClick={addApiConfig} className="w-full">
                                      Ajouter
                                    </Button>
                                  </div>
                                </div>

                                <div>
                                  <h3 className="font-semibold mb-3">Accès Client</h3>
                                  <div className="space-y-2 mb-4">
                                    {clientAccess.length > 0 ? (
                                      clientAccess.map((access) => (
                                        <div key={access.id} className="p-3 bg-muted rounded">
                                          <p className="text-sm">Accès accordé le {new Date(access.granted_at).toLocaleDateString()}</p>
                                        </div>
                                      ))
                                    ) : (
                                      <p className="text-sm text-muted-foreground">Aucun accès client</p>
                                    )}
                                  </div>

                                  <div className="space-y-3 pt-3 border-t">
                                    <Label>Donner accès à un client</Label>
                                    <Input
                                      placeholder="Email du client"
                                      type="email"
                                      value={newClientEmail}
                                      onChange={(e) => setNewClientEmail(e.target.value)}
                                    />
                                    <Button onClick={addClientAccess} className="w-full">
                                      Donner accès
                                    </Button>
                                  </div>
                                </div>

                                <div>
                                  <h3 className="font-semibold mb-3">Mises à jour du projet</h3>
                                  <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
                                    {projectUpdates.length > 0 ? (
                                      projectUpdates.map((update) => (
                                        <div key={update.id} className="p-3 bg-muted rounded space-y-1">
                                          <div className="flex items-start justify-between">
                                            <p className="font-medium">{update.title}</p>
                                            <Badge variant="outline">{update.status}</Badge>
                                          </div>
                                          <p className="text-sm text-muted-foreground">{update.description}</p>
                                          <p className="text-xs text-muted-foreground">
                                            {new Date(update.created_at).toLocaleString()}
                                          </p>
                                        </div>
                                      ))
                                    ) : (
                                      <p className="text-sm text-muted-foreground">Aucune mise à jour</p>
                                    )}
                                  </div>

                                  <div className="space-y-3 pt-3 border-t">
                                    <Label>Ajouter une mise à jour</Label>
                                    <Input
                                      placeholder="Titre"
                                      value={newUpdate.title}
                                      onChange={(e) =>
                                        setNewUpdate({ ...newUpdate, title: e.target.value })
                                      }
                                    />
                                    <Textarea
                                      placeholder="Description"
                                      value={newUpdate.description}
                                      onChange={(e) =>
                                        setNewUpdate({ ...newUpdate, description: e.target.value })
                                      }
                                      rows={3}
                                    />
                                    <Select
                                      value={newUpdate.status}
                                      onValueChange={(value) =>
                                        setNewUpdate({ ...newUpdate, status: value })
                                      }
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="info">Info</SelectItem>
                                        <SelectItem value="success">Succès</SelectItem>
                                        <SelectItem value="warning">Attention</SelectItem>
                                        <SelectItem value="error">Erreur</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <Button onClick={addProjectUpdate} className="w-full">
                                      Ajouter
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Admin;
