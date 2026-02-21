import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, Shield, Settings, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

const DEFAULT_PREFERENCES: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
};

export const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      // Délai pour une meilleure UX
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      analytics: true,
      marketing: true,
    };
    savePreferences(allAccepted);
  };

  const handleRejectAll = () => {
    const onlyNecessary: CookiePreferences = {
      necessary: true,
      analytics: false,
      marketing: false,
    };
    savePreferences(onlyNecessary);
  };

  const handleSavePreferences = () => {
    savePreferences(preferences);
  };

  const savePreferences = (prefs: CookiePreferences) => {
    localStorage.setItem("cookie-consent", JSON.stringify(prefs));
    localStorage.setItem("cookie-consent-date", new Date().toISOString());
    setIsVisible(false);
    
    // Appliquer les préférences (ex: activer/désactiver analytics)
    if (prefs.analytics) {
      // Activer Google Analytics si configuré
      console.log("Analytics cookies accepted");
    }
    if (prefs.marketing) {
      // Activer les cookies marketing si configurés
      console.log("Marketing cookies accepted");
    }
  };

  const cookieCategories = [
    {
      id: "necessary",
      label: "Cookies essentiels",
      description: "Nécessaires au fonctionnement du site. Ils ne peuvent pas être désactivés.",
      icon: Shield,
      required: true,
    },
    {
      id: "analytics",
      label: "Cookies analytiques",
      description: "Nous aident à comprendre comment vous utilisez le site pour l'améliorer.",
      icon: Settings,
      required: false,
    },
    {
      id: "marketing",
      label: "Cookies marketing",
      description: "Utilisés pour vous proposer des publicités pertinentes.",
      icon: Cookie,
      required: false,
    },
  ];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-lg z-50"
        >
          <div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            {/* Header avec gradient */}
            <div className="bg-gradient-to-r from-primary/20 to-primary/5 px-6 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Cookie className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Nous respectons votre vie privée</h3>
                  <p className="text-sm text-muted-foreground">Gérez vos préférences de cookies</p>
                </div>
                <button
                  onClick={() => setIsVisible(false)}
                  className="ml-auto p-1.5 rounded-lg hover:bg-muted transition-colors"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <AnimatePresence mode="wait">
                {!showSettings ? (
                  <motion.div
                    key="main"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Nous utilisons des cookies pour améliorer votre expérience, analyser le trafic et 
                      personnaliser le contenu. Vous pouvez choisir d'accepter tous les cookies ou 
                      personnaliser vos préférences.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        onClick={handleAcceptAll}
                        className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Tout accepter
                      </Button>
                      <Button
                        onClick={handleRejectAll}
                        variant="outline"
                        className="flex-1 border-border hover:bg-muted"
                      >
                        Refuser
                      </Button>
                    </div>

                    <button
                      onClick={() => setShowSettings(true)}
                      className="w-full text-center text-sm text-primary hover:underline py-2 transition-colors"
                    >
                      Personnaliser mes choix
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="settings"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-3">
                      {cookieCategories.map((category) => (
                        <div
                          key={category.id}
                          className={cn(
                            "p-4 rounded-xl border transition-colors",
                            preferences[category.id as keyof CookiePreferences]
                              ? "border-primary/30 bg-primary/5"
                              : "border-border bg-muted/30"
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                              <category.icon className="w-4 h-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-foreground text-sm">
                                  {category.label}
                                </span>
                                <Switch
                                  checked={preferences[category.id as keyof CookiePreferences]}
                                  onCheckedChange={(checked) =>
                                    setPreferences((prev) => ({
                                      ...prev,
                                      [category.id]: checked,
                                    }))
                                  }
                                  disabled={category.required}
                                  className="shrink-0"
                                />
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {category.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button
                        onClick={() => setShowSettings(false)}
                        variant="ghost"
                        className="flex-1"
                      >
                        Retour
                      </Button>
                      <Button
                        onClick={handleSavePreferences}
                        className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                      >
                        Sauvegarder
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 bg-muted/30 border-t border-border">
              <p className="text-xs text-muted-foreground text-center">
                En savoir plus dans notre{" "}
                <Link to="/politique-cookies" className="text-primary hover:underline">
                  politique de confidentialité
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
