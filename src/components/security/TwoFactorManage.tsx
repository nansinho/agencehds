import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { Loader2, Shield, ShieldCheck, ShieldOff } from "lucide-react";
import { TwoFactorSetup } from "./TwoFactorSetup";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const TwoFactorManage = () => {
  const [loading, setLoading] = useState(true);
  const [isEnabled, setIsEnabled] = useState(false);
  const [factors, setFactors] = useState<any[]>([]);
  const [showSetup, setShowSetup] = useState(false);
  const [showDisableDialog, setShowDisableDialog] = useState(false);

  useEffect(() => {
    checkMfaStatus();
  }, []);

  const checkMfaStatus = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      
      if (error) throw error;

      if (data) {
        const verifiedFactors = data.totp.filter(f => f.status === 'verified');
        setFactors(verifiedFactors);
        setIsEnabled(verifiedFactors.length > 0);
      }
    } catch (error: any) {
      console.error("Erreur lors de la vérification du statut 2FA:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async () => {
    setLoading(true);
    try {
      // Désactiver tous les facteurs
      for (const factor of factors) {
        const { error } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
        if (error) throw error;
      }

      toast.success("2FA désactivé avec succès");
      setIsEnabled(false);
      setFactors([]);
      setShowDisableDialog(false);
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de la désactivation du 2FA");
    } finally {
      setLoading(false);
    }
  };

  const handleSetupComplete = () => {
    setShowSetup(false);
    checkMfaStatus();
  };

  if (loading && !showSetup) {
    return (
      <Card className="bg-secondary border-border">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (showSetup) {
    return <TwoFactorSetup onComplete={handleSetupComplete} />;
  }

  return (
    <>
      <Card className="bg-secondary border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle className="text-foreground">Authentification à deux facteurs</CardTitle>
            </div>
            {isEnabled ? (
              <ShieldCheck className="h-6 w-6 text-green-500" />
            ) : (
              <ShieldOff className="h-6 w-6 text-muted-foreground" />
            )}
          </div>
          <CardDescription>
            {isEnabled
              ? "Votre compte est protégé par l'authentification à deux facteurs"
              : "Ajoutez une couche de sécurité supplémentaire à votre compte"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEnabled ? (
            <>
              <Alert className="bg-green-500/10 border-green-500/20">
                <ShieldCheck className="h-4 w-4 text-green-500" />
                <AlertDescription className="text-foreground">
                  Le 2FA est activé. Vous devrez entrer un code de vérification à chaque connexion.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Nombre d'appareils configurés : {factors.length}
                </p>
                <Button
                  variant="destructive"
                  onClick={() => setShowDisableDialog(true)}
                  disabled={loading}
                >
                  Désactiver le 2FA
                </Button>
              </div>
            </>
          ) : (
            <>
              <Alert className="bg-card border-border">
                <AlertDescription className="text-muted-foreground">
                  L'authentification à deux facteurs ajoute une couche de sécurité supplémentaire
                  en demandant un code depuis votre téléphone lors de la connexion.
                </AlertDescription>
              </Alert>

              <Button onClick={() => setShowSetup(true)} className="w-full">
                Activer le 2FA
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Désactiver le 2FA ?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Êtes-vous sûr de vouloir désactiver l'authentification à deux facteurs ?
              Votre compte sera moins sécurisé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisable}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Désactiver
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
