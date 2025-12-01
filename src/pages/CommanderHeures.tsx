import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { hourlyPackages, type HourlyPackage } from "@/data/maintenanceOffers";
import { Clock, Calendar, Zap, Check, Loader2 } from "lucide-react";
import { z } from "zod";

const orderSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(100),
  email: z.string().trim().email("Email invalide").max(255),
  phone: z.string().trim().max(20).optional(),
  company: z.string().trim().max(200).optional()
});

const CommanderHeures = () => {
  const [searchParams] = useSearchParams();
  const packageId = searchParams.get("package");
  const { toast } = useToast();
  
  const [selectedPackage, setSelectedPackage] = useState<HourlyPackage | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: ""
  });

  useEffect(() => {
    if (packageId) {
      const pkg = hourlyPackages.find(p => p.id === packageId);
      if (pkg) setSelectedPackage(pkg);
    }
  }, [packageId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!selectedPackage) {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner un package",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      // Validate form with Zod
      const validation = orderSchema.safeParse(formData);
      if (!validation.success) {
        const firstError = validation.error.errors[0];
        toast({
          title: "Erreur de validation",
          description: firstError.message,
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('orders')
        .insert({
          customer_name: validation.data.name,
          customer_email: validation.data.email,
          customer_phone: validation.data.phone || null,
          customer_company: validation.data.company || null,
          offer_type: selectedPackage.id,
          options: [],
          setup_price: selectedPackage.totalPrice,
          monthly_price: 0,
          total_first_payment: selectedPackage.totalPrice,
          status: 'pending',
          payment_status: 'unpaid'
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Commande créée !",
        description: "Nous allons vous rediriger vers le paiement...",
      });
      
    } catch (error: any) {
      console.error('Error creating order:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la création de votre commande",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-dark">
      <Header />
      <Breadcrumb />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-4">
              Commander un <span className="text-gradient">Pack d'Heures</span>
            </h1>
            <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
              Achetez un quota d'heures pour vos besoins ponctuels de support et développement
            </p>
          </motion.div>

          {!selectedPackage ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <Card className="bg-navy-medium border-navy-light p-8 max-w-md mx-auto">
                <p className="text-white mb-4">Sélectionnez un pack d'heures depuis la page tarifs</p>
                <Button onClick={() => window.location.href = '/tarifs'} className="bg-primary">
                  Voir les packs
                </Button>
              </Card>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Order Form */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-2"
              >
                <Card className="border-navy-light bg-navy-medium">
                  <CardHeader>
                    <CardTitle className="text-white">Vos informations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div>
                        <Label htmlFor="name" className="text-white font-medium mb-2 block">
                          Nom complet <span className="text-primary">*</span>
                        </Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="bg-navy-light border-navy-light text-white focus:border-primary h-12"
                          placeholder="Jean Dupont"
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="email" className="text-white font-medium mb-2 block">
                          Email <span className="text-primary">*</span>
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="bg-navy-light border-navy-light text-white focus:border-primary h-12"
                          placeholder="jean.dupont@email.com"
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="phone" className="text-white font-medium mb-2 block">
                          Téléphone
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="bg-navy-light border-navy-light text-white focus:border-primary h-12"
                          placeholder="06 12 34 56 78"
                        />
                      </div>

                      <div>
                        <Label htmlFor="company" className="text-white font-medium mb-2 block">
                          Entreprise
                        </Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                          className="bg-navy-light border-navy-light text-white focus:border-primary h-12"
                          placeholder="Nom de votre entreprise"
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-primary hover:bg-primary/90 text-white text-lg py-7 font-semibold"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Traitement en cours...
                          </>
                        ) : (
                          `Procéder au paiement - ${selectedPackage.totalPrice}€`
                        )}
                      </Button>

                      <p className="text-xs text-gray-400 text-center">
                        🔒 Paiement 100% sécurisé via Stripe<br/>
                        Paiement unique - Valable {selectedPackage.validity}
                      </p>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Summary */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Card className="bg-navy-medium border-primary/30 sticky top-24">
                  <CardHeader>
                    <CardTitle className="text-white">Récapitulatif</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Selected Package */}
                    <div>
                      {selectedPackage.popular && (
                        <Badge className="bg-primary text-white mb-3">Populaire</Badge>
                      )}
                      {selectedPackage.discount && (
                        <Badge className="bg-green-500/20 text-green-300 border-green-500/50 mb-3 ml-2">
                          -{selectedPackage.discount}%
                        </Badge>
                      )}
                      
                      <h3 className="text-2xl font-bold text-white mb-4">{selectedPackage.name}</h3>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center gap-3 p-3 bg-navy-light rounded-lg">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-400">Volume d'heures</p>
                            <p className="text-lg font-bold text-white">{selectedPackage.hours}h</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-navy-light rounded-lg">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-400">Validité</p>
                            <p className="text-lg font-bold text-white">{selectedPackage.validity}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mb-6">
                        <p className="text-sm text-gray-400 mb-3">Inclus dans ce pack :</p>
                        <ul className="space-y-2">
                          {selectedPackage.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                              <Zap className="text-primary w-4 h-4 mt-0.5 flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className="border-t border-primary/30 pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400">Prix par heure</span>
                        <span className="text-lg font-semibold text-white">{selectedPackage.pricePerHour}€</span>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-gray-400">Total</span>
                        <span className="text-3xl font-bold text-primary">{selectedPackage.totalPrice}€</span>
                      </div>
                      
                      {selectedPackage.discount && (
                        <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                          <p className="text-sm text-green-400 text-center">
                            ✨ Vous économisez {selectedPackage.discount}% par rapport au tarif standard
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CommanderHeures;
