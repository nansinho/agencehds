import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, ShoppingCart, TrendingUp, Ticket, FileText, Mail, Eye } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const AdminDashboard = () => {
  // Fetch all statistics
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      // Use Promise.allSettled to handle potential permission errors gracefully
      const results = await Promise.allSettled([
        supabase.from("orders").select("*", { count: "exact" }),
        supabase.from("tickets").select("*", { count: "exact" }),
        supabase.from("invoices").select("total_amount"),
        supabase.from("blog_posts").select("*", { count: "exact" }),
        supabase.from("newsletter_subscribers").select("*", { count: "exact" }),
        supabase.from("analytics_events").select("*").gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
      ]);

      // Extract data safely, defaulting to empty arrays/0 if access denied
      const orders = results[0].status === 'fulfilled' ? results[0].value : { data: [], count: 0 };
      const tickets = results[1].status === 'fulfilled' ? results[1].value : { data: [], count: 0 };
      const invoices = results[2].status === 'fulfilled' ? results[2].value : { data: [], count: 0 };
      const blog = results[3].status === 'fulfilled' ? results[3].value : { data: [], count: 0 };
      const newsletter = results[4].status === 'fulfilled' ? results[4].value : { data: [], count: 0 };
      const analytics = results[5].status === 'fulfilled' ? results[5].value : { data: [], count: 0 };

      let totalRevenue = 0;
      if (Array.isArray(invoices.data)) {
        for (const inv of invoices.data) {
          totalRevenue += Number((inv as any).total_amount || 0);
        }
      }
      const pendingTickets = Array.isArray(tickets.data)
        ? tickets.data.filter((t: any) => t.status === 'open').length 
        : 0;

      return {
        totalRevenue,
        totalOrders: orders.count || 0,
        totalTickets: tickets.count || 0,
        pendingTickets,
        totalBlogPosts: blog.count || 0,
        totalSubscribers: newsletter.count || 0,
        monthlyVisits: analytics.data?.length || 0,
      };
    },
  });

  const { data: recentOrders } = useQuery({
    queryKey: ["recent-orders"],
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);
      return data;
    },
  });

  const { data: revenueChart } = useQuery({
    queryKey: ["revenue-chart"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select("created_at, total_amount")
        .gte("created_at", new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000).toISOString())
        .order("created_at", { ascending: true });

      // Return empty array if access denied
      if (error || !data) return [];

      // Group by month
      const monthlyData: Record<string, number> = {};
      data.forEach(item => {
        const month = new Date(item.created_at).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
        monthlyData[month] = (monthlyData[month] || 0) + Number(item.total_amount);
      });

      return Object.entries(monthlyData).map(([month, revenue]) => ({
        month,
        revenue: Math.round(revenue),
      }));
    },
  });

  const kpiCards = [
    {
      title: "Revenu Total",
      value: `${stats?.totalRevenue.toFixed(0) || 0}€`,
      description: "Depuis le début",
      icon: DollarSign,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Commandes",
      value: stats?.totalOrders || 0,
      description: "Total des commandes",
      icon: ShoppingCart,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Tickets Actifs",
      value: stats?.pendingTickets || 0,
      description: `${stats?.totalTickets || 0} total`,
      icon: Ticket,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
    {
      title: "Articles Blog",
      value: stats?.totalBlogPosts || 0,
      description: "Publications totales",
      icon: FileText,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Abonnés Newsletter",
      value: stats?.totalSubscribers || 0,
      description: "Inscrits actifs",
      icon: Mail,
      color: "text-pink-500",
      bgColor: "bg-pink-500/10",
    },
    {
      title: "Visites (30j)",
      value: stats?.monthlyVisits || 0,
      description: "Dernier mois",
      icon: Eye,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Vue d'ensemble de votre activité</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <Card key={idx} className="bg-secondary border-border hover:bg-secondary/80 transition-all">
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="bg-secondary border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Évolution du Revenu</CardTitle>
            <CardDescription>Revenus des 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueChart}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(174 100% 40%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(174 100% 40%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 30% 18%)" />
                <XAxis dataKey="month" stroke="hsl(215 20% 65%)" style={{ fontSize: 12 }} />
                <YAxis stroke="hsl(215 20% 65%)" style={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(215 35% 12%)",
                    border: "1px solid hsl(215 30% 18%)",
                    borderRadius: "8px",
                    color: "hsl(0 0% 100%)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(174 100% 40%)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card className="bg-secondary border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Commandes Récentes</CardTitle>
            <CardDescription>Les 5 dernières commandes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders?.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium text-foreground">{order.customer_name}</p>
                    <p className="text-sm text-muted-foreground">{order.offer_type}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary">{order.total_first_payment}€</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
