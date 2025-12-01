import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { Loader2, Shield, AlertTriangle } from "lucide-react";

interface TwoFactorSetupProps {
  onComplete: () => void;
}

export const TwoFactorSetup = ({ onComplete }: TwoFactorSetupProps) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'enroll' | 'verify'>('enroll');
  const [qrCode, setQrCode] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [factorId, setFactorId] = useState<string>("");
  const [verifyCode, setVerifyCode] = useState("");

  const handleEnroll = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
      });

      if (error) throw error;

      if (data) {
        setQrCode(data.totp.qr_code);
        setSecret(data.totp.secret);
        setFactorId(data.id);
        setStep('verify');
        toast.success("QR Code généré ! Scannez-le avec votre application d'authentification.");
      }
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de l'activation du 2FA");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: verifyCode,
      });

      if (error) throw error;

      toast.success("2FA activé avec succès !");
      onComplete();
    } catch (error: any) {
      toast.error(error.message || "Code invalide");
    } finally {
      setLoading(false);
    }
  };

  if (step === 'enroll') {
    return (
      <Card className="bg-secondary border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle className="text-foreground">Activer l'authentification à deux facteurs</CardTitle>
          </div>
          <CardDescription>
            Ajoutez une couche de sécurité supplémentaire à votre compte
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="bg-card border-border">
            <AlertTriangle className="h-4 w-4 text-primary" />
            <AlertDescription className="text-muted-foreground">
              Vous aurez besoin d'une application d'authentification comme Google Authenticator,
              Authy ou Microsoft Authenticator pour scanner le QR code.
            </AlertDescription>
          </Alert>

          <Button onClick={handleEnroll} disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Générer le QR Code
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-secondary border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Configurer votre application</CardTitle>
        <CardDescription>
          Scannez le QR code avec votre application d'authentification
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center gap-4">
          <div className="bg-white p-4 rounded-lg">
            <QRCodeSVG value={qrCode} size={200} />
          </div>
          
          <Alert className="bg-card border-border">
            <AlertDescription className="text-muted-foreground text-sm">
              <strong>Code secret (si vous ne pouvez pas scanner) :</strong>
              <br />
              <code className="text-primary break-all">{secret}</code>
            </AlertDescription>
          </Alert>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="verify-code" className="text-foreground">
              Code de vérification (6 chiffres)
            </Label>
            <Input
              id="verify-code"
              type="text"
              placeholder="000000"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              required
              className="bg-card border-border text-foreground text-center text-2xl tracking-widest"
            />
          </div>

          <Button type="submit" disabled={loading || verifyCode.length !== 6} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Vérifier et activer
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
