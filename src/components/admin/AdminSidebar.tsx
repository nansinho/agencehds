import { Home, FileText, Users, Ticket, Mail, BarChart3, Settings, Folder, Tag, TrendingUp, Shield, Sparkles, ExternalLink, MessageSquare, MapPin, FileCheck, Activity, Layers, TestTube2 } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import logoOfficial from "@/assets/logo-official.svg";

const menuItems = [
  {
    title: "Dashboard",
    items: [
      { title: "Vue d'ensemble", url: "/admin", icon: Home, exact: true },
      { title: "Statistiques", url: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "IA",
    items: [
      { title: "Outils IA", url: "/admin/ai", icon: Sparkles },
    ],
  },
  {
    title: "Contenu",
    items: [
      { title: "Blog", url: "/admin/blog", icon: FileText },
      { title: "Projets", url: "/admin/projects", icon: Folder },
      { title: "Offres", url: "/admin/offers", icon: Tag },
      { title: "Villes", url: "/admin/cities", icon: MapPin },
      { title: "Services Localisés", url: "/admin/service-pages", icon: Layers },
      { title: "SEO", url: "/admin/seo", icon: TrendingUp },
    ],
  },
  {
    title: "Clients",
    items: [
      { title: "Demandes de devis", url: "/admin/quote-requests", icon: FileCheck },
      { title: "Tickets", url: "/admin/tickets", icon: Ticket },
      { title: "Messages Contact", url: "/admin/contact-messages", icon: MessageSquare },
      { title: "Utilisateurs", url: "/admin/users", icon: Users },
    ],
  },
  {
    title: "Marketing",
    items: [
      { title: "Newsletter", url: "/admin/newsletter", icon: Mail },
      { title: "Prix Dynamiques", url: "/admin/pricing", icon: Tag },
    ],
  },
  {
    title: "Configuration",
    items: [
      { title: "Paramètres", url: "/admin/settings", icon: Settings },
      { title: "Sécurité", url: "/admin/security", icon: Shield },
      { title: "Logs Sécurité", url: "/admin/security-logs", icon: Activity },
    ],
  },
  {
    title: "Développement",
    items: [
      { title: "🧪 Test Responsive", url: "/admin/responsive-test", icon: TestTube2 },
    ],
  },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar className={isCollapsed ? "w-16" : "w-64"} collapsible="icon">
      <SidebarContent className="bg-card border-r border-border">
        <div className={`p-4 ${isCollapsed ? "flex justify-center" : ""}`}>
          <img 
            src={logoOfficial} 
            alt="HDS Admin" 
            className={isCollapsed ? "h-8" : "h-10"}
          />
        </div>

        {!isCollapsed && (
          <div className="px-4 pb-4">
            <Link to="/">
              <Button variant="outline" size="sm" className="w-full border-primary/50 text-primary hover:bg-primary hover:text-white">
                <ExternalLink className="mr-2 h-4 w-4" />
                Voir le site
              </Button>
            </Link>
          </div>
        )}

        {menuItems.map((group, idx) => (
          <SidebarGroup key={idx}>
            {!isCollapsed && (
              <SidebarGroupLabel className="text-muted-foreground text-xs uppercase tracking-wider px-4">
                {group.title}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = item.exact 
                    ? location.pathname === item.url
                    : location.pathname.startsWith(item.url);
                  
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild>
                        <NavLink
                          to={item.url}
                          end={item.exact}
                          className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                            isActive
                              ? "bg-primary text-white"
                              : "text-foreground/80 hover:bg-muted hover:text-foreground"
                          }`}
                        >
                          <item.icon className="h-5 w-5 flex-shrink-0" />
                          {!isCollapsed && <span className="text-sm font-medium">{item.title}</span>}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
