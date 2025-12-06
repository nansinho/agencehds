import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Area, AreaChart, Bar, BarChart, Line, LineChart, Pie, PieChart, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { TrendingUp, Users, Clock, Eye, FileText, MessageSquare, AlertCircle, BarChart3 } from "lucide-react";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";
import { fr } from "date-fns/locale";

const AdminAnalytics = () => {
  // Fetch analytics events (30 days)
  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ["analytics-events-30d"],
    queryFn: async () => {
      const thirtyDaysAgo = subDays(new Date(), 30).toISOString();
      const { data, error } = await supabase
        .from("analytics_events")
        .select("*")
        .gte("created_at", thirtyDaysAgo)
        .order("created_at", { ascending: true });
      
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch analytics sessions
  const { data: sessions } = useQuery({
    queryKey: ["analytics-sessions-30d"],
    queryFn: async () => {
      const thirtyDaysAgo = subDays(new Date(), 30).toISOString();
      const { data, error } = await supabase
        .from("analytics_sessions")
        .select("*")
        .gte("created_at", thirtyDaysAgo);
      
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch page views with duration
  const { data: pageViews } = useQuery({
    queryKey: ["analytics-page-views-30d"],
    queryFn: async () => {
      const thirtyDaysAgo = subDays(new Date(), 30).toISOString();
      const { data, error } = await supabase
        .from("analytics_page_views")
        .select("*")
        .gte("created_at", thirtyDaysAgo);
      
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch quote requests
  const { data: quoteRequests } = useQuery({
    queryKey: ["analytics-quotes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quote_requests")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch contact messages
  const { data: contactMessages } = useQuery({
    queryKey: ["analytics-contacts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch tickets
  const { data: tickets } = useQuery({
    queryKey: ["analytics-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("*");
      if (error) throw error;
      return data || [];
    },
  });

  // Generate last 14 days for chart
  const last14Days = eachDayOfInterval({
    start: subDays(new Date(), 13),
    end: new Date(),
  });

  // Process daily visits data
  const dailyVisitsMap = events?.reduce((acc: Record<string, number>, event) => {
    if (event.event_type === 'page_view') {
      const date = format(new Date(event.created_at), 'yyyy-MM-dd');
      acc[date] = (acc[date] || 0) + 1;
    }
    return acc;
  }, {}) || {};

  const visitsChartData = last14Days.map(date => ({
    date: format(date, 'dd/MM', { locale: fr }),
    fullDate: format(date, 'yyyy-MM-dd'),
    visits: dailyVisitsMap[format(date, 'yyyy-MM-dd')] || 0,
  }));

  // Calculate stats
  const totalPageViews = events?.filter(e => e.event_type === 'page_view').length || 0;
  const uniqueSessions = sessions?.length || new Set(events?.map(e => e.session_id)).size;
  
  // Calculate average time from page_views table
  const avgTimeSeconds = pageViews && pageViews.length > 0 
    ? pageViews.reduce((sum, pv) => sum + (pv.duration_seconds || 0), 0) / pageViews.length
    : 0;
  const avgTimeMinutes = avgTimeSeconds / 60;

  // Conversion rate: quote requests / unique sessions
  const conversionRate = uniqueSessions > 0 
    ? ((quoteRequests?.length || 0) / uniqueSessions * 100) 
    : 0;

  // Quote requests by month
  const quotesByMonth = quoteRequests?.reduce((acc: Record<string, number>, quote) => {
    const month = format(new Date(quote.created_at), 'MMM', { locale: fr });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {}) || {};

  const quotesChartData = Object.entries(quotesByMonth).map(([month, count]) => ({
    month,
    demandes: count,
  }));

  // Contact messages by month
  const contactsByMonth = contactMessages?.reduce((acc: Record<string, number>, msg) => {
    const month = format(new Date(msg.created_at), 'MMM', { locale: fr });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {}) || {};

  const contactsChartData = Object.entries(contactsByMonth).map(([month, count]) => ({
    month,
    messages: count,
  }));

  // Tickets by status
  const ticketsByStatus = tickets?.reduce((acc: Record<string, number>, ticket) => {
    const statusLabels: Record<string, string> = {
      'open': 'Ouvert',
      'in-progress': 'En cours',
      'closed': 'Fermé',
      'pending': 'En attente',
    };
    const label = statusLabels[ticket.status] || ticket.status;
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {}) || {};

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(142, 71%, 45%)', 'hsl(var(--muted))'];

  const ticketsPieData = Object.entries(ticketsByStatus).map(([status, value], idx) => ({
    name: status,
    value,
    color: COLORS[idx % COLORS.length],
  }));

  // Top pages
  const pageViewCounts = events?.reduce((acc: Record<string, number>, event) => {
    if (event.event_type === 'page_view' && event.page_url) {
      acc[event.page_url] = (acc[event.page_url] || 0) + 1;
    }
    return acc;
  }, {}) || {};

  const topPages = Object.entries(pageViewCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const hasData = totalPageViews > 0 || (quoteRequests && quoteRequests.length > 0) || (contactMessages && contactMessages.length > 0);

  const kpiCards = [
    {
      title: "Pages Vues",
      value: totalPageViews,
      description: "30 derniers jours",
      icon: Eye,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Sessions Uniques",
      value: uniqueSessions,
      description: "Visiteurs distincts",
      icon: Users,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      title: "Temps Moyen",
      value: avgTimeMinutes > 0 ? `${avgTimeMinutes.toFixed(1)}min` : "—",
      description: "Par page",
      icon: Clock,
      color: "text-violet-500",
      bgColor: "bg-violet-500/10",
    },
    {
      title: "Taux de Conversion",
      value: conversionRate > 0 ? `${conversionRate.toFixed(1)}%` : "—",
      description: "Visiteurs → Devis",
      icon: TrendingUp,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
  ];

  const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
      <BarChart3 className="h-12 w-12 mb-4 opacity-50" />
      <p className="text-center">{message}</p>
      <p className="text-sm text-center mt-2 max-w-md">
        Les données apparaîtront ici lorsque des visiteurs navigueront sur votre site.
      </p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Analytics</h1>
        <p className="text-muted-foreground">Analyses des performances de votre site</p>
      </div>

      {!hasData && !eventsLoading && (
        <Card className="border-amber-500/50 bg-amber-500/5">
          <CardContent className="flex items-center gap-4 py-4">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0" />
            <div>
              <p className="font-medium text-foreground">Pas encore de données</p>
              <p className="text-sm text-muted-foreground">
                Le suivi des visiteurs est maintenant activé. Les statistiques s'afficheront une fois que des visiteurs auront navigué sur votre site.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <Card key={idx} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
                  <Icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{kpi.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{kpi.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Demandes de Devis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{quoteRequests?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Total reçues</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              Messages Contact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{contactMessages?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Total reçus</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              Tickets Support
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{tickets?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {tickets?.filter(t => t.status === 'open').length || 0} ouverts
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Tabs */}
      <Tabs defaultValue="traffic">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="traffic">Trafic</TabsTrigger>
          <TabsTrigger value="quotes">Devis</TabsTrigger>
          <TabsTrigger value="contacts">Messages</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
        </TabsList>

        <TabsContent value="traffic">
          <Card>
            <CardHeader>
              <CardTitle>Visites Quotidiennes</CardTitle>
              <CardDescription>Nombre de pages vues par jour (14 derniers jours)</CardDescription>
            </CardHeader>
            <CardContent>
              {visitsChartData.some(d => d.visits > 0) ? (
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={visitsChartData}>
                    <defs>
                      <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" style={{ fontSize: 12 }} />
                    <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--foreground))",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="visits"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorVisits)"
                      name="Visites"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState message="Aucune donnée de trafic disponible" />
              )}
            </CardContent>
          </Card>

          {/* Top Pages */}
          {topPages.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Pages les Plus Visitées</CardTitle>
                <CardDescription>Top 5 des pages par nombre de vues</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPages.map(([page, count], idx) => (
                    <div key={page} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-muted-foreground w-6">{idx + 1}.</span>
                        <span className="text-sm text-foreground truncate max-w-[300px]">{page}</span>
                      </div>
                      <span className="text-sm font-semibold text-primary">{count} vues</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="quotes">
          <Card>
            <CardHeader>
              <CardTitle>Demandes de Devis</CardTitle>
              <CardDescription>Évolution des demandes de devis par mois</CardDescription>
            </CardHeader>
            <CardContent>
              {quotesChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={quotesChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" style={{ fontSize: 12 }} />
                    <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--foreground))",
                      }}
                    />
                    <Bar dataKey="demandes" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} name="Demandes" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState message="Aucune demande de devis reçue" />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contacts">
          <Card>
            <CardHeader>
              <CardTitle>Messages de Contact</CardTitle>
              <CardDescription>Évolution des messages reçus par mois</CardDescription>
            </CardHeader>
            <CardContent>
              {contactsChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={contactsChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" style={{ fontSize: 12 }} />
                    <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--foreground))",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="messages"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--primary))", r: 6 }}
                      name="Messages"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState message="Aucun message de contact reçu" />
              )}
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
                {ticketsPieData.length > 0 ? (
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
                ) : (
                  <EmptyState message="Aucun ticket de support" />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistiques Support</CardTitle>
                <CardDescription>Métriques de performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-muted-foreground">Tickets ouverts</span>
                  <span className="font-semibold text-foreground">
                    {tickets?.filter(t => t.status === 'open').length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-muted-foreground">En cours</span>
                  <span className="font-semibold text-foreground">
                    {tickets?.filter(t => t.status === 'in-progress').length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-muted-foreground">Fermés</span>
                  <span className="font-semibold text-emerald-500">
                    {tickets?.filter(t => t.status === 'closed').length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-muted-foreground">Taux de résolution</span>
                  <span className="font-semibold text-primary">
                    {tickets && tickets.length > 0
                      ? `${((tickets.filter(t => t.status === 'closed').length / tickets.length) * 100).toFixed(0)}%`
                      : "—"}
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
