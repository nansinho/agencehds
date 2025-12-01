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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { maintenanceOffers, type MaintenanceOffer } from "@/data/maintenanceOffers";
import { additionalOptions } from "@/data/additionalOptions";
import { Shield, Check, Loader2, Bot, Wrench, Globe, ShoppingCart, Sparkles } from "lucide-react";
import { z } from "zod";

const orderSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(100),
  email: z.string().trim().email("Email invalide").max(255),
  phone: z.string().trim().max(20).optional(),
  company: z.string().trim().max(200).optional()
});

const CommanderMaintenance = () => {
  const [searchParams] = useSearchParams();
  const offerId = searchParams.get("offer");
  const { toast } = useToast();
  
  const [selectedOffer, setSelectedOffer] = useState<MaintenanceOffer | null>(null);
  const [contractType, setContractType] = useState<"6months" | "12months" | "24months">("12months");
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: ""
  });

  useEffect(() => {
    if (offerId) {
      const offer = maintenanceOffers.find(o => o.id === offerId);
      if (offer) setSelectedOffer(offer);
    }
  }, [offerId]);

  const toggleOption = (optionId: string) => {
    setSelectedOptions(prev =>
      prev.includes(optionId)
        ? prev.filter(id => id !== optionId)
        : [...prev, optionId]
    );
  };

  const calculateTotal = () => {
    if (!selectedOffer) return { monthlyTotal: 0, setupTotal: 0 };
    const basePrice = contractType === "24months" 
      ? selectedOffer.monthlyPrice24Months 
      : contractType === "12months" 
      ? selectedOffer.monthlyPrice12Months 
      : selectedOffer.monthlyPrice6Months;
    
    const monthlyTotal = selectedOptions.reduce((sum, optionId) => {
      const option = additionalOptions.find(o => o.id === optionId);
      return sum + (option?.monthlyPrice || 0);
    }, basePrice);

    const setupTotal = selectedOptions.reduce((sum, optionId) => {
      const option = additionalOptions.find(o => o.id === optionId);
      return sum + (option?.setupPrice || 0);
    }, 0);
    
    return { monthlyTotal, setupTotal };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!selectedOffer) {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner une offre",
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

      const { monthlyTotal, setupTotal } = calculateTotal();
      
      const { data, error } = await supabase
        .from('orders')
        .insert({
          customer_name: validation.data.name,
          customer_email: validation.data.email,
          customer_phone: validation.data.phone || null,
          customer_company: validation.data.company || null,
          offer_type: `${selectedOffer.id}_${contractType}`,
          options: selectedOptions,
          setup_price: setupTotal,
          monthly_price: monthlyTotal,
          total_first_payment: monthlyTotal + setupTotal,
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

  const getCategoryIcon = (category: string) => {
    if (category === "IA") return <Bot className="h-4 w-4" />;
    if (category === "WordPress") return <Wrench className="h-4 w-4" />;
    return null;
  };

  const getMaintenanceBadges = (offerId: string) => {
    if (offerId === "maintenance_wordpress") {
      return (
        <>
          <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/50 backdrop-blur-sm flex items-center gap-1.5">
            <Globe className="w-3 h-3" />
            WordPress
          </Badge>
          <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/50 backdrop-blur-sm flex items-center gap-1.5">
            <ShoppingCart className="w-3 h-3" />
            WooCommerce
          </Badge>
        </>
      );
    } else if (offerId === "maintenance_ia") {
      return (
        <Badge className="bg-primary/20 text-primary border border-primary/50 backdrop-blur-sm flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" />
          IA
        </Badge>
      );
    }
    return null;
  };

  const relevantOptions = selectedOffer 
    ? additionalOptions.filter(opt => 
        opt.categories.some(cat => cat === "Tous" || selectedOffer.categories.includes(cat as any))
      )
    : [];

  const { monthlyTotal, setupTotal } = calculateTotal();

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
              Souscrire à un <span className="text-gradient">Service de Maintenance</span>
            </h1>
            <p className="text-gray-400 text-center mb-8 max-w-2xl mx-auto">
              Maintenez votre site en toute sérénité avec nos services professionnels
            </p>
          </motion.div>

          {!selectedOffer ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <Card className="bg-navy-medium border-navy-light p-8 max-w-md mx-auto">
                <p className="text-white mb-4">Sélectionnez une offre de maintenance depuis la page tarifs</p>
                <Button onClick={() => window.location.href = '/tarifs'} className="bg-primary">
                  Voir les offres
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
                          <>
                            {setupTotal > 0 ? (
                              <span>Procéder au paiement - {monthlyTotal + setupTotal}€ premier mois puis {monthlyTotal}€/mois</span>
                            ) : (
                              <span>Procéder au paiement - {monthlyTotal}€/mois</span>
                            )}
                          </>
                        )}
                      </Button>

                      <p className="text-xs text-gray-400 text-center">
                        🔒 Paiement 100% sécurisé via Stripe<br/>
                        Engagement {contractType === "24months" ? "24 mois" : contractType === "12months" ? "12 mois" : "6 mois"}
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
                    {/* Selected Offer */}
                    <div>
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        {selectedOffer.popular && (
                          <Badge className="bg-primary/10 text-primary border border-primary/30">Populaire</Badge>
                        )}
                        {getMaintenanceBadges(selectedOffer.id)}
                      </div>
                      <h3 className="text-lg font-bold text-white mb-2">{selectedOffer.name}</h3>
                      <p className="text-sm text-gray-400 mb-4">{selectedOffer.description}</p>
                      
                      <ul className="space-y-3 mb-4">
                        {selectedOffer.features.map((feature, idx) => {
                          const isNegative = feature.includes('❌');
                          return (
                            <li key={idx} className="flex items-start gap-3 text-sm text-gray-300">
                              {!isNegative && (
                                <Shield className="text-primary w-5 h-5 mt-0.5 flex-shrink-0" />
                              )}
                              <span className={isNegative ? 'ml-0' : ''}>{feature}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* Contract Type */}
                    <div className="border-t border-navy-light pt-4">
                      <p className="text-sm text-gray-400 mb-3">Type de contrat</p>
                      <div className="space-y-2">
                        <Button
                          variant={contractType === "6months" ? "default" : "outline"}
                          onClick={() => setContractType("6months")}
                          className={`w-full ${contractType === "6months" ? "bg-primary" : "border-primary/50 text-primary"}`}
                        >
                          6 mois - {selectedOffer.monthlyPrice6Months}€/mois
                        </Button>
                        <Button
                          variant={contractType === "12months" ? "default" : "outline"}
                          onClick={() => setContractType("12months")}
                          className={`w-full ${contractType === "12months" ? "bg-primary" : "border-primary/50 text-primary"}`}
                        >
                          12 mois - {selectedOffer.monthlyPrice12Months}€/mois
                          <Badge className="ml-2 bg-green-500">1 mois offert</Badge>
                        </Button>
                        <Button
                          variant={contractType === "24months" ? "default" : "outline"}
                          onClick={() => setContractType("24months")}
                          className={`w-full ${contractType === "24months" ? "bg-primary" : "border-primary/50 text-primary"}`}
                        >
                          24 mois - {selectedOffer.monthlyPrice24Months}€/mois
                          <Badge className="ml-2 bg-green-500">2 mois offerts</Badge>
                        </Button>
                      </div>
                    </div>

                    {/* Additional Options */}
                    {relevantOptions.length > 0 && (
                      <div className="border-t border-navy-light pt-4">
                        <p className="text-sm text-gray-400 mb-3">Options disponibles</p>
                        <div className="space-y-2">
                          {relevantOptions.map(option => {
                            const isSelected = selectedOptions.includes(option.id);
                            return (
                              <motion.div
                                key={option.id}
                                whileHover={{ scale: 1.02, x: 4 }}
                                whileTap={{ scale: 0.98 }}
                                transition={{ duration: 0.2 }}
                                onClick={() => toggleOption(option.id)}
                                className={`
                                  p-3 rounded-lg border cursor-pointer transition-all duration-200
                                  ${isSelected 
                                    ? 'bg-primary/10 border-primary shadow-md shadow-primary/20' 
                                    : 'bg-navy-dark/50 border-navy-light hover:border-primary/50 hover:bg-navy-dark/80'
                                  }
                                `}
                              >
                                <div className="flex items-start gap-3">
                                  <div className={`
                                    w-2 h-2 rounded-full flex-shrink-0 mt-2 transition-all
                                    ${isSelected ? 'bg-primary shadow-lg shadow-primary/50' : 'bg-gray-600'}
                                  `} />
                                  <div className="flex-1">
                                    <p className={`text-sm font-medium transition-colors ${
                                      isSelected ? 'text-white' : 'text-gray-300'
                                    }`}>
                                      {option.name}
                                    </p>
                                    <p className="text-xs mt-0.5">
                                      {option.setupPrice > 0 && option.monthlyPrice > 0 ? (
                                        <span className="text-primary font-medium">{option.setupPrice}€ + {option.monthlyPrice}€/mois</span>
                                      ) : option.setupPrice > 0 ? (
                                        <span className="text-orange-400 font-medium">{option.setupPrice}€ ponctuel</span>
                                      ) : (
                                        <span className="text-primary font-medium">+{option.monthlyPrice}€/mois</span>
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Total */}
                    <div className="border-t border-primary/30 pt-4">
                      {setupTotal > 0 && (
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm">Frais ponctuels</span>
                          <span className="text-xl font-bold text-orange-400">{setupTotal}€</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400">Mensuel</span>
                        <span className="text-3xl font-bold text-primary">{monthlyTotal}€</span>
                      </div>
                      {setupTotal > 0 && (
                        <div className="flex items-center justify-between mb-2 pb-2 border-b border-navy-light">
                          <span className="text-white font-semibold">Premier paiement</span>
                          <span className="text-2xl font-bold text-green-400">{monthlyTotal + setupTotal}€</span>
                        </div>
                      )}
                      {contractType === "12months" && (
                        <p className="text-xs text-green-400">
                          🎁 1 mois offert (Économisez {selectedOffer.monthlyPrice6Months}€)
                        </p>
                      )}
                      {contractType === "24months" && (
                        <p className="text-xs text-green-400">
                          🎁 2 mois offerts (Économisez {(selectedOffer.monthlyPrice6Months * 2).toFixed(0)}€)
                        </p>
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

export default CommanderMaintenance;
