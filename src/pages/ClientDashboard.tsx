import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { Loader2, Package, Clock, CheckCircle, AlertCircle, Bell, Settings, TrendingUp, LogOut, Bot, Shield } from "lucide-react";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import logoOfficial from "@/assets/logo-official.svg";
import { AIChatbot } from "@/components/client/AIChatbot";
import { ClientTickets } from "@/components/client/ClientTickets";
import { ClientTimeTracking } from "@/components/client/ClientTimeTracking";
import { ClientDeliverables } from "@/components/client/ClientDeliverables";
import { ClientInvoicing } from "@/components/client/ClientInvoicing";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  offer_type: string;
  setup_price: number;
  monthly_price: number;
  status: string;
  payment_status: string;
  created_at: string;
  options: any;
}

interface ProjectUpdate {
  id: string;
  title: string;
  description: string;
  status: string;
  created_at: string;
}

const ClientDashboard = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading, signOut, isAdmin } = useAuth();
  const adminViewClientId = searchParams.get('adminViewClient');
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewedClientEmail, setViewedClientEmail] = useState<string>("");

  // Determine which user ID and email to use
  const effectiveUserId = isAdmin && adminViewClientId ? adminViewClientId : user?.id;
  const effectiveEmail = isAdmin && adminViewClientId ? viewedClientEmail : user?.email;

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [authLoading, user, navigate]);

  // Fetch client profile if admin is viewing
  useEffect(() => {
    const fetchClientProfile = async () => {
      if (isAdmin && adminViewClientId) {
        const { data } = await supabase
          .from('profiles')
          .select('email')
          .eq('id', adminViewClientId)
          .single();
        
        if (data) {
          setViewedClientEmail(data.email);
        }
      }
    };
    fetchClientProfile();
  }, [isAdmin, adminViewClientId]);

  useEffect(() => {
    if (effectiveEmail) {
      fetchData();
      
      // Setup realtime subscription for updates
      const channel = supabase
        .channel('project-updates-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'project_updates',
          },
          () => {
            fetchUpdates();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [effectiveEmail]);

  const fetchData = async () => {
    await Promise.all([fetchOrders(), fetchUpdates()]);
    setLoading(false);
  };

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("customer_email", effectiveEmail)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      console.error(error);
      toast.error("Erreur lors du chargement des commandes");
    }
  };

  const fetchUpdates = async () => {
    try {
      const { data, error } = await supabase
        .from("project_updates")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUpdates(data || []);
    } catch (error: any) {
      console.error(error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "in_progress":
        return <Clock className="h-5 w-5 text-blue-500" />;
      case "pending":
        return <Package className="h-5 w-5 text-yellow-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Terminé";
      case "in_progress":
        return "En cours";
      case "pending":
        return "En attente";
      case "cancelled":
        return "Annulé";
      default:
        return status;
    }
  };

  if (authLoading || loading || (isAdmin && adminViewClientId && !viewedClientEmail)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[hsl(var(--navy-dark))]">
      {/* Custom minimal header for dashboard */}
      <header className="sticky top-0 z-50 bg-navy-medium/80 backdrop-blur-sm border-b border-navy-light">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center">
              <img src={logoOfficial} alt="HDS Agency" className="h-10 transition-transform duration-300 hover:scale-110" />
            </Link>
            <div className="flex items-center gap-2">
              {!isAdmin && (
                <Link to="/security-settings">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Settings className="h-4 w-4" />
                    <span className="hidden sm:inline">Sécurité</span>
                  </Button>
                </Link>
              )}
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-2">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Déconnexion</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {isAdmin && adminViewClientId && (
        <Alert className="mx-4 mt-4">
          <Shield className="h-4 w-4" />
          <AlertDescription>
            Mode administrateur : Vous visualisez le compte de {viewedClientEmail}
          </AlertDescription>
        </Alert>
      )}

      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-2 text-gradient">
                  {isAdmin && adminViewClientId ? `Espace Client - ${viewedClientEmail}` : "Mon Espace"}
                </h1>
                <p className="text-muted-foreground text-lg">Suivez l'avancement de vos projets</p>
              </div>
              {!isAdmin && (
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Bell className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Settings className="h-5 w-5" />
                  </Button>
                </div>
              )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="border-navy-light bg-navy-medium/50 backdrop-blur">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Projets actifs</p>
                        <p className="text-3xl font-bold">{orders.filter(o => o.status === "in_progress").length}</p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Package className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-navy-light bg-navy-medium/50 backdrop-blur">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Projets terminés</p>
                        <p className="text-3xl font-bold">{orders.filter(o => o.status === "completed").length}</p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                        <CheckCircle className="h-6 w-6 text-green-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="border-navy-light bg-navy-medium/50 backdrop-blur">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Mises à jour</p>
                        <p className="text-3xl font-bold">{updates.length}</p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-blue-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </motion.div>

          {/* Main Tabs Navigation */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
              <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
              <TabsTrigger value="projects">Projets</TabsTrigger>
              <TabsTrigger value="tickets">Tickets</TabsTrigger>
              <TabsTrigger value="time">Temps</TabsTrigger>
              <TabsTrigger value="billing">Facturation</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-3">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="lg:col-span-2"
                >
                  <Card className="border-navy-light bg-navy-medium/30 backdrop-blur">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-2xl">Projets Récents</CardTitle>
                          <CardDescription>Vos derniers projets</CardDescription>
                        </div>
                        <Package className="h-8 w-8 text-primary opacity-50" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {orders.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                            <Package className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <p className="text-muted-foreground mb-2">Aucun projet pour le moment</p>
                        </div>
                      ) : (
                        orders.slice(0, 3).map((order, idx) => (
                          <motion.div
                            key={order.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + idx * 0.1 }}
                            className="relative overflow-hidden rounded-xl border border-navy-light bg-navy-medium/50 p-5"
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="font-bold text-xl">{order.offer_type}</h3>
                                  <Badge variant={order.status === "completed" ? "default" : "secondary"}>
                                    {getStatusIcon(order.status)}
                                    <span className="ml-1">{getStatusLabel(order.status)}</span>
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Card className="border-navy-light bg-navy-medium/30 backdrop-blur h-full">
                    <CardHeader>
                      <CardTitle className="text-2xl">Mises à jour</CardTitle>
                      <CardDescription>Actualités récentes</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {updates.length === 0 ? (
                        <div className="text-center py-8">
                          <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                          <p className="text-sm text-muted-foreground">Aucune mise à jour</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {updates.slice(0, 5).map((update) => (
                            <div key={update.id} className="p-3 rounded-lg border border-navy-light bg-navy-medium/50">
                              <h3 className="font-semibold text-sm">{update.title}</h3>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(update.created_at).toLocaleDateString("fr-FR")}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </TabsContent>

            <TabsContent value="projects">
              <Card className="border-navy-light bg-navy-medium/30 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-2xl">Tous les Projets</CardTitle>
                  <CardDescription>Liste complète de vos projets</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="p-5 rounded-xl border border-navy-light bg-navy-medium/50">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-xl">{order.offer_type}</h3>
                        <Badge variant={order.status === "completed" ? "default" : "secondary"}>
                          {getStatusLabel(order.status)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Prix mensuel</p>
                          <p className="text-lg font-bold text-primary">{order.monthly_price}€/mois</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Installation</p>
                          <p className="text-lg font-bold">{order.setup_price}€</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tickets">
              <ClientTickets clientId={effectiveUserId} />
            </TabsContent>

            <TabsContent value="time">
              <ClientTimeTracking clientEmail={effectiveEmail} />
            </TabsContent>

            <TabsContent value="billing">
              <ClientInvoicing clientEmail={effectiveEmail} />
            </TabsContent>
          </Tabs>

          {/* AI Chatbot */}
          {!isAdmin && <AIChatbot />}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ClientDashboard;
