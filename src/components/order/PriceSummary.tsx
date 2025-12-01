import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Offer } from "@/data/offers";
import type { AdditionalOption } from "@/data/additionalOptions";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

interface PriceSummaryProps {
  selectedOffer: Offer;
  selectedOptions: string[];
  additionalOptions: AdditionalOption[];
  pricing: {
    setup: number;
    monthly: number;
    firstPayment: number;
  };
}

export const PriceSummary = ({ 
  selectedOffer, 
  selectedOptions, 
  additionalOptions,
  pricing 
}: PriceSummaryProps) => {
  const selectedAdditionalOptions = additionalOptions.filter(opt => 
    selectedOptions.includes(opt.id)
  );

  return (
    <div className="sticky top-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card className="border-navy-light bg-navy-medium overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          
          <CardContent className="p-6 relative z-10">
            <h3 className="text-xl font-bold text-white mb-6">Récapitulatif</h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-white font-medium">{selectedOffer.name}</div>
                  <div className="text-xs text-gray-400 mt-1">Création + 1er mois</div>
                </div>
                <span className="text-white font-semibold">{selectedOffer.setupPrice + selectedOffer.monthlyPrice}€</span>
              </div>
              
              {selectedAdditionalOptions.length > 0 && (
                <>
                  <Separator className="bg-navy-light" />
                  <div className="space-y-3">
                    <div className="text-sm text-gray-400 font-medium">Options additionnelles</div>
                    {selectedAdditionalOptions.map((option) => (
                      <div key={option.id} className="flex justify-between items-start text-sm">
                        <div className="flex items-start gap-2 flex-1">
                          <Check className="text-primary w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300">{option.name}</span>
                        </div>
                        <span className="text-gray-300 ml-2">+{option.setupPrice + option.monthlyPrice}€</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Separator className="bg-navy-light my-6" />

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-white">
                <span className="font-medium">Total création</span>
                <span className="font-bold">{pricing.setup}€</span>
              </div>
              
              <div className="flex justify-between text-white">
                <span className="font-medium">Abonnement mensuel</span>
                <span className="font-bold">{pricing.monthly}€/mois</span>
              </div>
            </div>

            <Separator className="bg-navy-light my-6" />

            <div 
              className="bg-gradient-to-br from-primary/20 to-primary/10 border-2 border-primary rounded-xl p-6 transition-transform duration-200 hover:scale-[1.02]"
            >
              <div className="text-center">
                <div className="text-gray-300 text-sm mb-2 font-medium">Premier paiement</div>
                <div className="text-5xl font-bold text-primary mb-1">
                  {pricing.firstPayment}€
                </div>
                <div className="text-xs text-gray-400">
                  Création + 1er mois d'abonnement
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              {[
                'Paiement sécurisé par Stripe',
                'Facturation mensuelle automatique',
                'Annulation possible à tout moment'
              ].map((text, index) => (
                <div key={index} className="flex items-center gap-2 text-xs text-gray-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};