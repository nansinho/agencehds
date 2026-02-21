import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { AutoPrerender } from "@/components/seo/AutoPrerender";
import { useAnalyticsTracking } from "@/hooks/useAnalyticsTracking";
import ScrollToTop from "@/components/ScrollToTop";
import FloatingButton from "@/components/FloatingButton";
import CookieConsent from "@/components/CookieConsent";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Commander from "./pages/Commander";
import CommanderMaintenance from "./pages/CommanderMaintenance";
import CommanderHeures from "./pages/CommanderHeures";
import Login from "./pages/Login";
import AdminNew from "./pages/AdminNew";
import ClientDashboard from "./pages/ClientDashboard";
import SecuritySettings from "./pages/SecuritySettings";
import Tarifs from "./pages/Tarifs";
import Contact from "./pages/Contact";
import Services from "./pages/Services";
import About from "./pages/About";
import Projets from "./pages/Projets";
import ProjetDetail from "./pages/ProjetDetail";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Sitemap from "./pages/Sitemap";
import Prerender from "./pages/Prerender";
import CityPage from "./pages/CityPage";
import VillesCouvertes from "./pages/VillesCouvertes";
import ServiceLocalPage from "./pages/ServiceLocalPage";
import MentionsLegales from "./pages/MentionsLegales";
import PolitiqueCookies from "./pages/PolitiqueCookies";
import UserProfile from "./pages/UserProfile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
    },
  },
});

const AnimatedRoutes = () => {
  const location = useLocation();
  
  // Track page views for analytics
  useAnalyticsTracking();
  
  return (
    <>
      <ScrollToTop />
      <UniversalSEO />
      <AutoPrerender />
      <div id="main-content">
        <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Index />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:slug" element={<ServiceLocalPage />} />
        <Route path="/a-propos" element={<About />} />
        <Route path="/projets" element={<Projets />} />
        <Route path="/projet/:slug" element={<ProjetDetail />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/commander" element={<Commander />} />
        <Route path="/commander-maintenance" element={<CommanderMaintenance />} />
        <Route path="/commander-heures" element={<CommanderHeures />} />
        <Route path="/tarifs" element={<Tarifs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/sitemap" element={<Sitemap />} />
        <Route path="/prerender/*" element={<Prerender />} />
        <Route path="/villes-couvertes" element={<VillesCouvertes />} />
        <Route path="/ville/:slug" element={<CityPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/auth" element={<Login />} />
        <Route path="/client-login" element={<Login />} />
        <Route path="/security-settings" element={<SecuritySettings />} />
        <Route path="/admin/*" element={<AdminNew />} />
        <Route path="/client-dashboard" element={<ClientDashboard />} />
        <Route path="/mentions-legales" element={<MentionsLegales />} />
        <Route path="/politique-cookies" element={<PolitiqueCookies />} />
        <Route path="/profil" element={<UserProfile />} />
        <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  );
};

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster />
        <Sonner />
        <AnimatedRoutes />
        <FloatingButton />
        <CookieConsent />
      </BrowserRouter>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
