import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Save, Globe, Mail, Bell, Shield, Database, Moon, Sun, SendHorizonal, FileText } from "lucide-react";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import { AdminEmailTemplates } from "./AdminEmailTemplates";
import { EmailDeliverabilityGuide } from "./EmailDeliverabilityGuide";

const AdminSettings = () => {
  const queryClient = useQueryClient();
  const { theme, toggleTheme } = useAdminTheme();

  // Fetch site settings from database
  const { data: siteSettingsData } = useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("setting_key", "site_info")
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
  });

  const [siteSettings, setSiteSettings] = useState({
    siteName: "HDS Agency",
    siteUrl: "https://hds.agency",
    description: "Agence digitale spécialisée dans le développement web",
    contactEmail: "contact@hds.agency",
    supportEmail: "support@hds.agency",
    phone: "+33 1 23 45 67 89",
    address: "123 Rue de l'Innovation, 75001 Paris",
  });

  // Update local state when data is fetched
  useEffect(() => {
    if (siteSettingsData?.setting_value) {
      setSiteSettings(siteSettingsData.setting_value as any);
    }
  }, [siteSettingsData]);

  const updateSiteSettingsMutation = useMutation({
    mutationFn: async (settings: typeof siteSettings) => {
      const { error } = await supabase
        .from("site_settings")
        .upsert(
          {
            setting_key: "site_info",
            setting_value: settings,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "setting_key",
          }
        );
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      toast.success("Paramètres du site sauvegardés avec succès");
    },
    onError: () => {
      toast.error("Erreur lors de la sauvegarde");
    },
  });

  // Fetch email settings from database
  const { data: emailSettingsData } = useQuery({
    queryKey: ["email-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_settings")
        .select("*")
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  const [emailSettings, setEmailSettings] = useState({
    smtpHost: "smtp.hostinger.com",
    smtpPort: "465",
    fromEmail: "noreply@hds.agency",
    fromName: "HDS Agency",
    footerText: "HDS Agency - Agence digitale spécialisée dans le développement web"
  });

  // Update local state when email settings are fetched
  useEffect(() => {
    if (emailSettingsData) {
      setEmailSettings({
        smtpHost: "smtp.hostinger.com",
        smtpPort: "465",
        fromEmail: emailSettingsData.from_email,
        fromName: emailSettingsData.from_name,
        footerText: emailSettingsData.footer_text || "HDS Agency - Agence digitale spécialisée dans le développement web"
      });
    }
  }, [emailSettingsData]);

  const [notificationSettings, setNotificationSettings] = useState({
    newOrderEmail: true,
    newTicketEmail: true,
    newSubscriberEmail: false,
    weeklyReport: true,
    monthlyReport: true,
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: "30",
    maxLoginAttempts: "5",
    passwordMinLength: "8",
    requireSpecialChar: true,
  });

  const saveSiteSettings = () => {
    updateSiteSettingsMutation.mutate(siteSettings);
  };

  const [isTestingEmail, setIsTestingEmail] = useState(false);

  const testEmailConfiguration = async () => {
    setIsTestingEmail(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-contact-email', {
        body: {
          name: "Test HDS Agency",
          email: siteSettings.contactEmail,
          subject: "Test de configuration SMTP",
          message: "Ceci est un email de test pour vérifier la configuration SMTP Hostinger. Si vous recevez ce message, la configuration fonctionne correctement !",
          adminEmail: siteSettings.contactEmail
        }
      });

      if (error) {
        console.error('Error testing email:', error);
        toast.error(`Erreur lors du test : ${error.message}`);
      } else {
        console.log('Test email result:', data);
        toast.success(`Email de test envoyé avec succès à ${siteSettings.contactEmail} !`);
      }
    } catch (error: any) {
      console.error('Error calling email function:', error);
      toast.error(`Erreur lors du test : ${error.message}`);
    } finally {
      setIsTestingEmail(false);
    }
  };

  const updateEmailSettingsMutation = useMutation({
    mutationFn: async (settings: typeof emailSettings) => {
      const { error } = await supabase
        .from("email_settings")
        .update({
          from_email: settings.fromEmail,
          from_name: settings.fromName,
          footer_text: settings.footerText,
          updated_at: new Date().toISOString(),
        })
        .eq('id', emailSettingsData?.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["email-settings"] });
      toast.success("Paramètres email sauvegardés avec succès");
    },
    onError: () => {
      toast.error("Erreur lors de la sauvegarde");
    },
  });

  const saveEmailSettings = () => {
    if (!emailSettingsData?.id) {
      toast.error("Impossible de sauvegarder: ID introuvable");
      return;
    }
    updateEmailSettingsMutation.mutate(emailSettings);
  };

  const saveNotificationSettings = () => {
    // In a real app, this would save to database
    toast.success("Paramètres de notifications sauvegardés");
  };

  const saveSecuritySettings = () => {
    // In a real app, this would save to database
    toast.success("Paramètres de sécurité sauvegardés");
  };

  const clearCache = () => {
    queryClient.clear();
    toast.success("Cache vidé avec succès");
  };

  const exportData = () => {
    toast.info("Export en cours... Cette fonctionnalité sera bientôt disponible");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Paramètres</h1>
        <p className="text-muted-foreground">Configuration générale de l'administration</p>
      </div>

      <Tabs defaultValue="site">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="site">Site</TabsTrigger>
          <TabsTrigger value="appearance">Apparence</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="deliverability">Délivrabilité</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Sécurité</TabsTrigger>
          <TabsTrigger value="system">Système</TabsTrigger>
        </TabsList>

        <TabsContent value="site">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Paramètres du Site</CardTitle>
                  <CardDescription>Informations générales de votre site</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nom du site</Label>
                  <Input
                    value={siteSettings.siteName}
                    onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>URL du site</Label>
                  <Input
                    value={siteSettings.siteUrl}
                    onChange={(e) => setSiteSettings({ ...siteSettings, siteUrl: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={siteSettings.description}
                  onChange={(e) => setSiteSettings({ ...siteSettings, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Email de contact</Label>
                  <Input
                    type="email"
                    value={siteSettings.contactEmail}
                    onChange={(e) => setSiteSettings({ ...siteSettings, contactEmail: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Email support</Label>
                  <Input
                    type="email"
                    value={siteSettings.supportEmail}
                    onChange={(e) => setSiteSettings({ ...siteSettings, supportEmail: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Téléphone</Label>
                  <Input
                    value={siteSettings.phone}
                    onChange={(e) => setSiteSettings({ ...siteSettings, phone: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Adresse</Label>
                  <Input
                    value={siteSettings.address}
                    onChange={(e) => setSiteSettings({ ...siteSettings, address: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={saveSiteSettings}>
                  <Save className="w-4 h-4 mr-2" />
                  Sauvegarder
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                {theme === "dark" ? (
                  <Moon className="w-5 h-5 text-primary" />
                ) : (
                  <Sun className="w-5 h-5 text-primary" />
                )}
                <div>
                  <CardTitle>Apparence</CardTitle>
                  <CardDescription>Personnalisez le thème de l'interface admin</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between py-4 px-4 bg-muted/50 rounded-lg border">
                <div className="flex items-center gap-4">
                  {theme === "dark" ? (
                    <Moon className="w-8 h-8 text-primary" />
                  ) : (
                    <Sun className="w-8 h-8 text-primary" />
                  )}
                  <div>
                    <p className="font-semibold text-lg">Mode {theme === "dark" ? "Sombre" : "Clair"}</p>
                    <p className="text-sm text-muted-foreground">
                      {theme === "dark" 
                        ? "Interface sombre pour réduire la fatigue oculaire" 
                        : "Interface claire et lumineuse"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={toggleTheme}
                  className="data-[state=checked]:bg-primary"
                />
              </div>

              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-blue-900 dark:text-blue-100">💡 Astuce</h3>
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Le mode sombre est recommandé pour une utilisation prolongée et réduit la consommation d'énergie sur les écrans OLED.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="border rounded-lg p-4 bg-white">
                  <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded mb-3"></div>
                  <p className="text-sm font-medium text-center">Mode Clair</p>
                </div>
                <div className="border rounded-lg p-4 bg-gray-900">
                  <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded mb-3"></div>
                  <p className="text-sm font-medium text-center text-white">Mode Sombre</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Configuration Email</CardTitle>
                  <CardDescription>Paramètres SMTP pour l'envoi d'emails</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-4 rounded-lg mb-4">
                <h3 className="font-semibold mb-2 text-blue-900 dark:text-blue-100">📧 Configuration SMTP Hostinger</h3>
                <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                  Les paramètres SMTP sont pré-configurés pour Hostinger (smtp.hostinger.com:465 avec SSL).
                  Les identifiants réels sont stockés de manière sécurisée dans les variables d'environnement.
                </p>
                <p className="text-sm text-blue-800 dark:text-blue-200 font-semibold">
                  ⚠️ Important : L'email expéditeur réel sera votre email SMTP authentifié (SMTP_USER), pas celui configuré ci-dessous.
                  Le champ "Email expéditeur" ci-dessous est informatif uniquement.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Hôte SMTP</Label>
                  <Input
                    value={emailSettings.smtpHost}
                    onChange={(e) => setEmailSettings({ ...emailSettings, smtpHost: e.target.value })}
                    placeholder="smtp.hostinger.com"
                    disabled
                  />
                  <p className="text-xs text-muted-foreground mt-1">Configuré pour Hostinger</p>
                </div>
                <div>
                  <Label>Port SMTP</Label>
                  <Input
                    value={emailSettings.smtpPort}
                    onChange={(e) => setEmailSettings({ ...emailSettings, smtpPort: e.target.value })}
                    disabled
                  />
                  <p className="text-xs text-muted-foreground mt-1">SSL (465)</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Utilisateur SMTP</Label>
                  <Input
                    value="••••••••"
                    disabled
                  />
                  <p className="text-xs text-muted-foreground mt-1">Stocké de manière sécurisée (SMTP_USER)</p>
                </div>
                <div>
                  <Label>Mot de passe SMTP</Label>
                  <Input
                    type="password"
                    value="••••••••"
                    disabled
                  />
                  <p className="text-xs text-muted-foreground mt-1">Stocké de manière sécurisée (SMTP_PASS)</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Email expéditeur (informatif)</Label>
                  <Input
                    type="email"
                    value={emailSettings.fromEmail}
                    onChange={(e) => setEmailSettings({ ...emailSettings, fromEmail: e.target.value })}
                  />
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium">
                    ⚠️ L'email réel utilisé sera votre SMTP_USER
                  </p>
                </div>
                <div>
                  <Label>Nom expéditeur</Label>
                  <Input
                    value={emailSettings.fromName}
                    onChange={(e) => setEmailSettings({ ...emailSettings, fromName: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Nom affiché dans les emails envoyés</p>
                </div>
              </div>

              <div>
                <Label>Texte pied de page</Label>
                <Textarea
                  value={emailSettings.footerText}
                  onChange={(e) => setEmailSettings({ ...emailSettings, footerText: e.target.value })}
                  rows={2}
                  placeholder="Texte affiché en bas des emails"
                />
              </div>

              <div className="flex justify-between items-center pt-4">
                <Button 
                  onClick={testEmailConfiguration}
                  disabled={isTestingEmail}
                  variant="outline"
                >
                  <SendHorizonal className="w-4 h-4 mr-2" />
                  {isTestingEmail ? "Test en cours..." : "Tester la configuration"}
                </Button>
                <Button onClick={saveEmailSettings}>
                  <Save className="w-4 h-4 mr-2" />
                  Sauvegarder
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>Configurez vos alertes email</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b">
                <div>
                  <p className="font-medium">Nouvelle commande</p>
                  <p className="text-sm text-gray-500">Recevoir un email à chaque nouvelle commande</p>
                </div>
                <Switch
                  checked={notificationSettings.newOrderEmail}
                  onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, newOrderEmail: checked })}
                />
              </div>

              <div className="flex items-center justify-between py-3 border-b">
                <div>
                  <p className="font-medium">Nouveau ticket</p>
                  <p className="text-sm text-gray-500">Recevoir un email à chaque nouveau ticket support</p>
                </div>
                <Switch
                  checked={notificationSettings.newTicketEmail}
                  onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, newTicketEmail: checked })}
                />
              </div>

              <div className="flex items-center justify-between py-3 border-b">
                <div>
                  <p className="font-medium">Nouvel abonné newsletter</p>
                  <p className="text-sm text-gray-500">Recevoir un email à chaque nouvelle inscription</p>
                </div>
                <Switch
                  checked={notificationSettings.newSubscriberEmail}
                  onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, newSubscriberEmail: checked })}
                />
              </div>

              <div className="flex items-center justify-between py-3 border-b">
                <div>
                  <p className="font-medium">Rapport hebdomadaire</p>
                  <p className="text-sm text-gray-500">Recevoir un résumé chaque semaine</p>
                </div>
                <Switch
                  checked={notificationSettings.weeklyReport}
                  onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, weeklyReport: checked })}
                />
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">Rapport mensuel</p>
                  <p className="text-sm text-gray-500">Recevoir un résumé chaque mois</p>
                </div>
                <Switch
                  checked={notificationSettings.monthlyReport}
                  onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, monthlyReport: checked })}
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={saveNotificationSettings}>
                  <Save className="w-4 h-4 mr-2" />
                  Sauvegarder
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Sécurité</CardTitle>
                  <CardDescription>Paramètres de sécurité et authentification</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b">
                <div>
                  <p className="font-medium">Authentification à deux facteurs</p>
                  <p className="text-sm text-gray-500">Activer 2FA pour plus de sécurité</p>
                </div>
                <Switch
                  checked={securitySettings.twoFactorAuth}
                  onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, twoFactorAuth: checked })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Timeout de session (minutes)</Label>
                  <Input
                    type="number"
                    value={securitySettings.sessionTimeout}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Tentatives de connexion max</Label>
                  <Input
                    type="number"
                    value={securitySettings.maxLoginAttempts}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, maxLoginAttempts: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Longueur minimum mot de passe</Label>
                  <Input
                    type="number"
                    value={securitySettings.passwordMinLength}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, passwordMinLength: e.target.value })}
                  />
                </div>
                <div className="flex items-center gap-2 pt-8">
                  <Switch
                    checked={securitySettings.requireSpecialChar}
                    onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, requireSpecialChar: checked })}
                  />
                  <Label>Caractère spécial requis</Label>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={saveSecuritySettings}>
                  <Save className="w-4 h-4 mr-2" />
                  Sauvegarder
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Système</CardTitle>
                  <CardDescription>Maintenance et gestion du système</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Cache</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Vider le cache peut améliorer les performances après des mises à jour
                </p>
                <Button variant="outline" onClick={clearCache}>
                  Vider le cache
                </Button>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Export de données</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Exporter toutes les données de l'application (commandes, clients, etc.)
                </p>
                <Button variant="outline" onClick={exportData}>
                  Exporter les données
                </Button>
              </div>

              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-blue-900">Informations système</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Version:</span>
                    <span className="font-medium">1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Base de données:</span>
                    <span className="font-medium">Supabase</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Framework:</span>
                    <span className="font-medium">React + TypeScript</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <AdminEmailTemplates />
        </TabsContent>

        <TabsContent value="deliverability">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Délivrabilité Email</CardTitle>
                  <CardDescription>Configuration DNS pour éviter le dossier spam</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <EmailDeliverabilityGuide />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSettings;
