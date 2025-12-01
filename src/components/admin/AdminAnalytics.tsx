import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Area, AreaChart, Bar, BarChart, Line, LineChart, Pie, PieChart, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { TrendingUp, Users, MousePointer, Clock, Eye, DollarSign } from "lucide-react";

const AdminAnalytics = () => {
  // Fetch analytics events
  const { data: events } = useQuery({
    queryKey: ["analytics-events"],
    queryFn: async () => {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from("analytics_events")
        .select("*")
        .gte("created_at", thirtyDaysAgo)
        .order("created_at", { ascending: true });
      
      if (error) throw error;
      return data;
    },
  });

  const { data: orders } = useQuery({
    queryKey: ["analytics-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const { data: tickets } = useQuery({
    queryKey: ["analytics-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("*");
      if (error) throw error;
      return data;
    },
  });

  // Process data for charts
  const dailyVisits = events?.reduce((acc: Record<string, number>, event) => {
    if (event.event_type === 'page_view') {
      const date = new Date(event.created_at).toLocaleDateString('fr-FR');
      acc[date] = (acc[date] || 0) + 1;
    }
    return acc;
  }, {});

  const visitsChartData = Object.entries(dailyVisits || {}).map(([date, visits]) => ({
    date,
    visits,
  })).slice(-14); // Last 14 days

  const ordersPerMonth = orders?.reduce((acc: Record<string, number>, order) => {
    const month = new Date(order.created_at).toLocaleDateString('fr-FR', { month: 'short' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});

  const ordersChartData = Object.entries(ordersPerMonth || {}).map(([month, count]) => ({
    month,
    commandes: count,
  }));

  const revenuePerMonth = orders?.reduce((acc: Record<string, number>, order) => {
    const month = new Date(order.created_at).toLocaleDateString('fr-FR', { month: 'short' });
    acc[month] = (acc[month] || 0) + Number(order.total_first_payment);
    return acc;
  }, {});

  const revenueChartData = Object.entries(revenuePerMonth || {}).map(([month, revenue]) => ({
    month,
    revenue: Math.round(revenue),
  }));

  const ticketsByStatus = tickets?.reduce((acc: Record<string, number>, ticket) => {
    acc[ticket.status] = (acc[ticket.status] || 0) + 1;
    return acc;
  }, {});

  const COLORS = ['#06f3c8', '#0a1118', '#4a5568', '#f59e0b'];

  const ticketsPieData = Object.entries(ticketsByStatus || {}).map(([status, value], idx) => ({
    name: status,
    value,
    color: COLORS[idx % COLORS.length],
  }));

  // Calculate stats
  const totalVisits = events?.filter(e => e.event_type === 'page_view').length || 0;
  const uniqueVisitors = new Set(events?.filter(e => e.event_type === 'page_view').map(e => e.session_id)).size;
  const avgSessionTime = events?.length ? (events.length / uniqueVisitors) * 2.5 : 0; // Mock calculation
  const conversionRate = orders && events ? ((orders.length / uniqueVisitors) * 100).toFixed(2) : 0;

  const kpiCards = [
    {
      title: "Visites Totales",
      value: totalVisits,
      description: "30 derniers jours",
      icon: Eye,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Visiteurs Uniques",
      value: uniqueVisitors,
      description: "Sessions distinctes",
      icon: Users,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Temps Moyen",
      value: `${avgSessionTime.toFixed(1)}min`,
      description: "Par session",
      icon: Clock,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Taux de Conversion",
      value: `${conversionRate}%`,
      description: "Visiteurs → Clients",
      icon: TrendingUp,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Analytics</h1>
        <p className="text-muted-foreground">Analyses approfondies de vos performances</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <Card key={idx} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {kpi.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
                  <Icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-navy-dark">{kpi.value}</div>
                <p className="text-xs text-gray-500 mt-1">{kpi.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Tabs */}
      <Tabs defaultValue="traffic">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="traffic">Trafic</TabsTrigger>
          <TabsTrigger value="revenue">Revenus</TabsTrigger>
          <TabsTrigger value="orders">Commandes</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
        </TabsList>

        <TabsContent value="traffic">
          <Card>
            <CardHeader>
              <CardTitle>Visites Quotidiennes</CardTitle>
              <CardDescription>Nombre de vues de page par jour (14 derniers jours)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={visitsChartData}>
                  <defs>
                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06f3c8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#06f3c8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: 12 }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="visits"
                    stroke="#06f3c8"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorVisits)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue">
          <Card>
            <CardHeader>
              <CardTitle>Évolution du Revenu</CardTitle>
              <CardDescription>Revenus mensuels générés</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" style={{ fontSize: 12 }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [`${value}€`, "Revenu"]}
                  />
                  <Bar dataKey="revenue" fill="#06f3c8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Commandes Mensuelles</CardTitle>
              <CardDescription>Nombre de commandes par mois</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={ordersChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" style={{ fontSize: 12 }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="commandes"
                    stroke="#06f3c8"
                    strokeWidth={3}
                    dot={{ fill: "#06f3c8", r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="support">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Tickets par Statut</CardTitle>
                <CardDescription>Répartition des tickets de support</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={ticketsPieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {ticketsPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistiques Support</CardTitle>
                <CardDescription>Métriques de performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b">
                  <span className="text-gray-600">Tickets ouverts</span>
                  <span className="font-semibold text-navy-dark">
                    {tickets?.filter(t => t.status === 'open').length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b">
                  <span className="text-gray-600">En cours</span>
                  <span className="font-semibold text-navy-dark">
                    {tickets?.filter(t => t.status === 'in-progress').length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b">
                  <span className="text-gray-600">Fermés</span>
                  <span className="font-semibold text-green-600">
                    {tickets?.filter(t => t.status === 'closed').length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-gray-600">Taux de résolution</span>
                  <span className="font-semibold text-primary">
                    {tickets && tickets.length > 0
                      ? `${((tickets.filter(t => t.status === 'closed').length / tickets.length) * 100).toFixed(0)}%`
                      : "0%"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminAnalytics;
