import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Search, FileText, Settings, Globe, BarChart3, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { SEOSettings } from "./seo/SEOSettings";
import { SEOPerformance } from "./seo/SEOPerformance";
import { SEOGuides } from "./seo/SEOGuides";
import { SEOAudit } from "./seo/SEOAudit";
import { PrerenderGuide } from "./PrerenderGuide";
import { SEOTester } from "./SEOTester";

type Section = 'dashboard' | 'settings' | 'performance' | 'guides' | 'audit';

const AdminSEO = () => {
  const [activeSection, setActiveSection] = useState<Section>('dashboard');

  const menuItems = [
    {
      id: 'dashboard' as Section,
      title: 'Vue d\'ensemble',
      description: 'Tableau de bord SEO',
      icon: BarChart3,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-950'
    },
    {
      id: 'audit' as Section,
      title: 'Audit Automatique',
      description: 'Analyse et recommandations',
      icon: Search,
      color: 'text-red-600',
      bgColor: 'bg-red-50 dark:bg-red-950'
    },
    {
      id: 'settings' as Section,
      title: 'Configuration SEO',
      description: 'Titres, descriptions et métadonnées',
      icon: Settings,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-950'
    },
    {
      id: 'performance' as Section,
      title: 'Performance Google',
      description: 'Suivi indexation et positions',
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-950'
    },
    {
      id: 'guides' as Section,
      title: 'Guides & Aide',
      description: 'Documentation et conseils',
      icon: FileText,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-950'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Référencement (SEO)</h1>
        <p className="text-muted-foreground">
          Optimisez votre visibilité sur Google et les moteurs de recherche
        </p>
      </div>

      {activeSection === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {menuItems.map((item) => (
              <Card 
                key={item.id}
                className="cursor-pointer hover:border-primary transition-all"
                onClick={() => setActiveSection(item.id)}
              >
                <CardHeader>
                  <div className={`w-12 h-12 ${item.bgColor} rounded-lg flex items-center justify-center mb-3`}>
                    <item.icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>

          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                C'est quoi le SEO ?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Le SEO (Search Engine Optimization) est l'optimisation de votre site pour les moteurs de recherche comme Google.
                Un bon SEO permet à vos clients de vous trouver facilement quand ils cherchent vos services.
              </p>
              <div className="grid gap-3 md:grid-cols-3">
                <div className="bg-background rounded-lg p-4 border">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Settings className="w-4 h-4 text-purple-600" />
                    Configuration
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Titres, descriptions et mots-clés de chaque page
                  </p>
                </div>
                <div className="bg-background rounded-lg p-4 border">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    Performance
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Suivez vos positions sur Google et vos visiteurs
                  </p>
                </div>
                <div className="bg-background rounded-lg p-4 border">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-blue-600" />
                    Indexation
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Assurez-vous que Google trouve toutes vos pages
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
              <CardDescription>Les tâches les plus courantes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                <Button 
                  variant="outline" 
                  className="justify-start h-auto py-4"
                  onClick={() => setActiveSection('settings')}
                >
                  <div className="flex items-start gap-3 text-left">
                    <Settings className="w-5 h-5 mt-0.5 text-purple-600" />
                    <div>
                      <div className="font-semibold mb-1">Configurer une page</div>
                      <div className="text-xs text-muted-foreground">Ajouter titre et description SEO</div>
                    </div>
                  </div>
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start h-auto py-4"
                  onClick={() => setActiveSection('performance')}
                >
                  <div className="flex items-start gap-3 text-left">
                    <Search className="w-5 h-5 mt-0.5 text-green-600" />
                    <div>
                      <div className="font-semibold mb-1">Vérifier mes positions</div>
                      <div className="text-xs text-muted-foreground">Voir comment Google me classe</div>
                    </div>
                  </div>
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start h-auto py-4"
                  onClick={() => setActiveSection('performance')}
                >
                  <div className="flex items-start gap-3 text-left">
                    <TrendingUp className="w-5 h-5 mt-0.5 text-blue-600" />
                    <div>
                      <div className="font-semibold mb-1">Suivre mes pages</div>
                      <div className="text-xs text-muted-foreground">Tracker l'indexation Google</div>
                    </div>
                  </div>
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start h-auto py-4"
                  onClick={() => setActiveSection('guides')}
                >
                  <div className="flex items-start gap-3 text-left">
                    <FileText className="w-5 h-5 mt-0.5 text-orange-600" />
                    <div>
                      <div className="font-semibold mb-1">Apprendre le SEO</div>
                      <div className="text-xs text-muted-foreground">Guides et bonnes pratiques</div>
                    </div>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeSection === 'settings' && (
        <div className="space-y-4">
          <Button variant="ghost" onClick={() => setActiveSection('dashboard')}>
            ← Retour au tableau de bord
          </Button>
          <SEOSettings />
        </div>
      )}

      {activeSection === 'performance' && (
        <div className="space-y-4">
          <Button variant="ghost" onClick={() => setActiveSection('dashboard')}>
            ← Retour au tableau de bord
          </Button>
          <SEOPerformance />
        </div>
      )}

      {activeSection === 'audit' && (
        <div className="space-y-4">
          <Button variant="ghost" onClick={() => setActiveSection('dashboard')}>
            ← Retour au tableau de bord
          </Button>
          <SEOAudit />
        </div>
      )}

      {activeSection === 'guides' && (
        <div className="space-y-4">
          <Button variant="ghost" onClick={() => setActiveSection('dashboard')}>
            ← Retour au tableau de bord
          </Button>
          <SEOTester />
          <PrerenderGuide />
          <SEOGuides />
        </div>
      )}
    </div>
  );
};

export default AdminSEO;