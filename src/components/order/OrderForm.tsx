import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Offer } from "@/data/offers";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { z } from "zod";

const orderSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(100, "Le nom ne peut pas dépasser 100 caractères"),
  email: z.string().trim().email("Email invalide").max(255, "L'email ne peut pas dépasser 255 caractères"),
  phone: z.string().trim().max(20, "Le téléphone ne peut pas dépasser 20 caractères").optional(),
  company: z.string().trim().max(200, "Le nom de l'entreprise ne peut pas dépasser 200 caractères").optional()
});

interface OrderFormProps {
  selectedOffer: Offer;
  selectedOptions: string[];
  pricing: {
    setup: number;
    monthly: number;
    firstPayment: number;
  };
}

export const OrderForm = ({ selectedOffer, selectedOptions, pricing }: OrderFormProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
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

      // Create order
      const { data, error } = await supabase
        .from('orders')
        .insert({
          customer_name: validation.data.name,
          customer_email: validation.data.email,
          customer_phone: validation.data.phone || null,
          customer_company: validation.data.company || null,
          offer_type: selectedOffer.id,
          options: selectedOptions,
          setup_price: pricing.setup,
          monthly_price: pricing.monthly,
          total_first_payment: pricing.firstPayment,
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

      // TODO: Redirect to Stripe Checkout
      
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="border-navy-light bg-navy-medium">
        <CardContent className="p-6">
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

            <div className="transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]">
              <Button
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-white text-lg py-7 font-semibold shadow-lg shadow-primary/20"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Traitement en cours...
                  </>
                ) : (
                  `Procéder au paiement - ${pricing.firstPayment}€`
                )}
              </Button>
            </div>

            <p className="text-xs text-gray-400 text-center leading-relaxed">
              🔒 Paiement 100% sécurisé via Stripe<br/>
              Vous serez ensuite facturé {pricing.monthly}€/mois
            </p>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};