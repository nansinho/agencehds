import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { OrderForm } from "./OrderForm";
import { Card } from "@/components/ui/card";
import { Check, ArrowRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Offer } from "@/data/offers";

interface OfferSelectionDialogProps {
  offer: Offer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const OfferSelectionDialog = ({ offer, open, onOpenChange }: OfferSelectionDialogProps) => {
  const [step, setStep] = useState<"options" | "form">("options");
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  if (!offer) return null;

  const handleOptionToggle = (option: string) => {
    setSelectedOptions(prev =>
      prev.includes(option)
        ? prev.filter(o => o !== option)
        : [...prev, option]
    );
  };

  const calculatePricing = () => {
    return {
      setup: offer.setupPrice,
      monthly: offer.monthlyPrice,
      firstPayment: offer.setupPrice + offer.monthlyPrice
    };
  };

  const pricing = calculatePricing();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-card to-navy-light border-primary/20">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent mb-2">
                {offer.name}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-base">
                {offer.description}
              </DialogDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="mt-6">
          <AnimatePresence mode="wait">
            {step === "options" ? (
              <motion.div
                key="options"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Pricing Summary */}
                <Card className="p-6 bg-gradient-to-r from-primary/10 to-teal-400/10 border-primary/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Frais d'installation</div>
                      <div className="text-3xl font-bold text-foreground">{pricing.setup}€</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground mb-1">Mensuel</div>
                      <div className="text-2xl font-semibold text-primary">{pricing.monthly}€/mois</div>
                    </div>
                  </div>
                </Card>

                {/* Features Included */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Check className="h-5 w-5 text-primary" />
                    Fonctionnalités incluses
                  </h3>
                  <div className="grid gap-3">
                    {offer.features.map((feature, index) => (
                      <Card key={index} className="p-4 bg-navy-dark/50 border-primary/10">
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 rounded-full bg-primary/20">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span className="text-foreground">{feature}</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Info supplémentaire */}
                <Card className="p-4 bg-primary/5 border-primary/20">
                  <p className="text-sm text-muted-foreground">
                    💡 Vous pourrez ajouter des options personnalisées lors de l'étape suivante
                  </p>
                </Card>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => setStep("form")}
                    className="flex-1 h-12 bg-gradient-to-r from-primary to-teal-400 hover:from-primary/90 hover:to-teal-400/90 text-white font-semibold shadow-lg"
                  >
                    Continuer vers le formulaire
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Button
                  variant="ghost"
                  onClick={() => setStep("options")}
                  className="mb-4 text-muted-foreground hover:text-foreground"
                >
                  ← Retour aux options
                </Button>
                <OrderForm
                  selectedOffer={offer}
                  selectedOptions={selectedOptions}
                  pricing={pricing}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
};
