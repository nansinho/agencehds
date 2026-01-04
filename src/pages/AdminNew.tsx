import { useEffect } from "react";
import { useNavigate, Routes, Route } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import { LogOut, Menu, Eye } from "lucide-react";
import { toast } from "sonner";
import { AdminThemeProvider } from "@/contexts/AdminThemeContext";
import AdminDashboard from "./admin/AdminDashboard";
import AdminProjects from "@/components/admin/AdminProjects";
import AdminTickets from "@/components/admin/AdminTickets";
import AdminBlog from "@/components/admin/AdminBlog";
import AdminNewsletter from "@/components/admin/AdminNewsletter";
import AdminPricing from "@/components/admin/AdminPricing";
import AdminAnalytics from "@/components/admin/AdminAnalytics";
import AdminSettings from "@/components/admin/AdminSettings";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminSEOSimple from "@/components/admin/AdminSEOSimple";
import AdminSecurity from "./admin/AdminSecurity";
import AdminAI from "./admin/AdminAI";
import AdminContactMessages from "@/components/admin/AdminContactMessages";
import AdminOffers from "@/components/admin/AdminOffers";
import { AdminCities } from "@/components/admin/AdminCities";
import { AdminQuoteRequests } from "@/components/admin/AdminQuoteRequests";
import AdminSecurityLogs from "@/components/admin/AdminSecurityLogs";
import { AdminServicePages } from "@/components/admin/AdminServicePages";
import AdminResponsiveTest from "@/components/admin/AdminResponsiveTest";

const AdminNew = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    } else if (!authLoading && user && !isAdmin) {
      toast.error("Accès refusé : vous n'êtes pas administrateur");
      navigate("/");
    }
  }, [authLoading, user, isAdmin, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  if (authLoading || !user || !isAdmin) {
    return null;
  }

  return (
    <AdminThemeProvider>
      <SidebarProvider>
        <div className="min-h-screen flex w-full overflow-x-hidden bg-background" data-admin-container>
          <AdminSidebar />
          
          <div className="flex-1 flex flex-col min-w-0">
            {/* Header */}
            <header className="h-16 border-b border-border bg-card flex items-center justify-between px-3 sm:px-6 sticky top-0 z-10">
              <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                <SidebarTrigger className="lg:hidden flex-shrink-0">
                  <Menu className="h-5 w-5" />
                </SidebarTrigger>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-semibold text-foreground truncate">Administration HDS</h2>
                  <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">Bienvenue, Admin</p>
                </div>
              </div>
              <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                <Button variant="outline" onClick={() => navigate("/")} size="sm" className="hidden sm:flex">
                  <Eye className="mr-2 h-4 w-4" />
                  Voir le site
                </Button>
                <Button variant="outline" onClick={() => navigate("/")} size="sm" className="sm:hidden px-2">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={handleSignOut} size="sm" className="hidden sm:flex">
                  <LogOut className="mr-2 h-4 w-4" />
                  Déconnexion
                </Button>
                <Button variant="outline" onClick={handleSignOut} size="sm" className="sm:hidden px-2">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-3 sm:p-6 overflow-y-auto overflow-x-hidden">
              <Routes>
                <Route path="/" element={<AdminDashboard />} />
                <Route path="/analytics" element={<AdminAnalytics />} />
                <Route path="/ai" element={<AdminAI />} />
                <Route path="/projects" element={<AdminProjects />} />
                <Route path="/blog" element={<AdminBlog />} />
                <Route path="/offers" element={<AdminOffers />} />
                <Route path="/cities" element={<AdminCities />} />
                <Route path="/service-pages" element={<AdminServicePages />} />
                <Route path="/seo" element={<AdminSEOSimple />} />
                <Route path="/tickets" element={<AdminTickets />} />
                <Route path="/contact-messages" element={<AdminContactMessages />} />
                <Route path="/quote-requests" element={<AdminQuoteRequests />} />
                <Route path="/users" element={<AdminUsers />} />
                <Route path="/newsletter" element={<AdminNewsletter />} />
                <Route path="/pricing" element={<AdminPricing />} />
                <Route path="/settings" element={<AdminSettings />} />
                <Route path="/security" element={<AdminSecurity />} />
                <Route path="/security-logs" element={<AdminSecurityLogs />} />
                <Route path="/responsive-test" element={<AdminResponsiveTest />} />
              </Routes>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </AdminThemeProvider>
  );
};

export default AdminNew;
