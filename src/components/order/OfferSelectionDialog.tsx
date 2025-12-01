import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { OrderForm } from "./OrderForm";
import { Card } from "@/components/ui/card";
import { Check, ArrowRight, X, Package, Shield, User, CheckCircle, PartyPopper, Calendar, Mail, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { Offer } from "@/data/offers";
import { additionalOptions, type AdditionalOption } from "@/data/additionalOptions";
import { maintenanceOffers, type MaintenanceOffer } from "@/data/maintenanceOffers";
import CaptchaChallenge from "@/components/CaptchaChallenge";

interface OfferSelectionDialogProps {
  offer: Offer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Step = "options" | "maintenance" | "form" | "captcha" | "success";

export const OfferSelectionDialog = ({ offer, open, onOpenChange }: OfferSelectionDialogProps) => {
  const [step, setStep] = useState<Step>("options");
  const [selectedAdditionalOptions, setSelectedAdditionalOptions] = useState<AdditionalOption[]>([]);
  const [selectedMaintenance, setSelectedMaintenance] = useState<MaintenanceOffer | null>(null);
  const [maintenanceDuration, setMaintenanceDuration] = useState<"monthly" | "6months" | "12months" | "24months">("monthly");
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [formDataToSubmit, setFormDataToSubmit] = useState<any>(null);
  const [quoteRequestId, setQuoteRequestId] = useState<string | null>(null);
  const [quoteRequestData, setQuoteRequestData] = useState<any>(null);

  if (!offer) return null;

  const handleAdditionalOptionToggle = (option: AdditionalOption) => {
    setSelectedAdditionalOptions(prev =>
      prev.find(o => o.id === option.id)
        ? prev.filter(o => o.id !== option.id)
        : [...prev, option]
    );
  };

  const calculatePricing = () => {
    let setupPrice = offer.setupPrice;
    let monthlyPrice = offer.monthlyPrice;

    // Add additional options pricing
    selectedAdditionalOptions.forEach(option => {
      setupPrice += option.setupPrice;
      monthlyPrice += option.monthlyPrice;
    });

    // Add maintenance pricing
    if (selectedMaintenance) {
      if (maintenanceDuration === "6months") {
        monthlyPrice += selectedMaintenance.monthlyPrice6Months;
      } else if (maintenanceDuration === "12months") {
        monthlyPrice += selectedMaintenance.monthlyPrice12Months;
      } else if (maintenanceDuration === "24months") {
        monthlyPrice += selectedMaintenance.monthlyPrice24Months;
      } else {
        monthlyPrice += selectedMaintenance.monthlyPrice;
      }
    }

    return {
      setup: setupPrice,
      monthly: monthlyPrice,
      firstPayment: setupPrice + monthlyPrice
    };
  };

  const pricing = calculatePricing();

  // Filter additional options based on offer category
  const filteredOptions = additionalOptions.filter(option =>
    option.categories.includes("Tous") || option.categories.includes(offer.category as any)
  );

  // Filter maintenance offers
  const filteredMaintenance = maintenanceOffers.filter(maintenance =>
    maintenance.categories.includes("Tous") || maintenance.categories.includes(offer.category as any)
  );

  const handleCaptchaSuccess = () => {
    setCaptchaVerified(true);
    // Submit the form data that was prepared
    if (formDataToSubmit) {
      formDataToSubmit.onSuccess();
    }
  };

  const handleFormReadyToSubmit = (submitCallback: () => void, requestData: any) => {
    setFormDataToSubmit({ onSuccess: submitCallback });
    setQuoteRequestData(requestData);
    setStep("captcha");
  };

  const handleSubmissionSuccess = (quoteId: string) => {
    setQuoteRequestId(quoteId);
    setStep("success");
  };

  const handleCloseDialog = () => {
    setStep("options");
    setSelectedAdditionalOptions([]);
    setSelectedMaintenance(null);
    setMaintenanceDuration("monthly");
    setCaptchaVerified(false);
    setFormDataToSubmit(null);
    setQuoteRequestId(null);
    setQuoteRequestData(null);
    onOpenChange(false);
  };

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
            {step === "options" && (
              <motion.div
                key="options"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 rounded-full bg-primary/20">
                    <Package className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">Options supplémentaires</h3>
                    <p className="text-sm text-muted-foreground">Personnalisez votre offre</p>
                  </div>
                </div>

                {filteredOptions.length > 0 ? (
                  <div className="grid gap-4">
                    {filteredOptions.map((option) => (
                      <Card
                        key={option.id}
                        className={`p-4 cursor-pointer transition-all border-2 ${
                          selectedAdditionalOptions.find(o => o.id === option.id)
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                        onClick={() => handleAdditionalOptionToggle(option)}
                      >
                        <div className="flex items-start gap-4">
                          <Checkbox
                            checked={!!selectedAdditionalOptions.find(o => o.id === option.id)}
                            onCheckedChange={() => handleAdditionalOptionToggle(option)}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-foreground mb-1">{option.name}</h4>
                            <p className="text-sm text-muted-foreground mb-2">{option.description}</p>
                            <div className="flex gap-4 text-sm">
                              {option.setupPrice > 0 && (
                                <span className="text-primary font-medium">+{option.setupPrice}€ installation</span>
                              )}
                              {option.monthlyPrice > 0 && (
                                <span className="text-primary font-medium">+{option.monthlyPrice}€/mois</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="p-6 bg-muted/20 border-border">
                    <p className="text-center text-muted-foreground">Aucune option disponible pour cette offre</p>
                  </Card>
                )}

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => setStep("maintenance")}
                    className="flex-1 h-12 bg-gradient-to-r from-primary to-teal-400 hover:from-primary/90 hover:to-teal-400/90 text-white font-semibold shadow-lg"
                  >
                    Continuer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === "maintenance" && (
              <motion.div
                key="maintenance"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <Button
                  variant="ghost"
                  onClick={() => setStep("options")}
                  className="mb-4 text-muted-foreground hover:text-foreground"
                >
                  ← Retour
                </Button>

                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 rounded-full bg-primary/20">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">Maintenance du site</h3>
                    <p className="text-sm text-muted-foreground">Protégez votre investissement</p>
                  </div>
                </div>

                {filteredMaintenance.length > 0 ? (
                  <>
                    <div className="grid gap-4">
                      {filteredMaintenance.map((maintenance) => (
                        <Card
                          key={maintenance.id}
                          className={`p-6 cursor-pointer transition-all border-2 ${
                            selectedMaintenance?.id === maintenance.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          } ${maintenance.popular ? "ring-2 ring-primary/30" : ""}`}
                          onClick={() => setSelectedMaintenance(maintenance)}
                        >
                          {maintenance.popular && (
                            <div className="inline-block px-3 py-1 bg-primary/20 rounded-full text-xs font-semibold text-primary mb-3">
                              Populaire
                            </div>
                          )}
                          <div className="flex items-start gap-4">
                            <Checkbox
                              checked={selectedMaintenance?.id === maintenance.id}
                              onCheckedChange={() => setSelectedMaintenance(maintenance)}
                            />
                            <div className="flex-1">
                              <h4 className="font-bold text-lg text-foreground mb-2">{maintenance.name}</h4>
                              <p className="text-sm text-muted-foreground mb-4">{maintenance.description}</p>
                              
                              <div className="grid gap-2 mb-4">
                                {maintenance.features.slice(0, 4).map((feature, idx) => (
                                  <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Check className="w-4 h-4 text-primary" />
                                    <span>{feature}</span>
                                  </div>
                                ))}
                              </div>

                              {selectedMaintenance?.id === maintenance.id && (
                                <div className="mt-4 p-4 bg-background rounded-lg border border-border">
                                  <Label className="text-sm font-medium text-foreground mb-3 block">
                                    Choisir la durée d'engagement
                                  </Label>
                                  <div className="grid grid-cols-2 gap-2">
                                    <Button
                                      type="button"
                                      variant={maintenanceDuration === "monthly" ? "default" : "outline"}
                                      onClick={() => setMaintenanceDuration("monthly")}
                                      className="h-auto flex-col items-start p-3"
                                    >
                                      <span className="font-semibold">Sans engagement</span>
                                      <span className="text-lg font-bold">{maintenance.monthlyPrice}€/mois</span>
                                    </Button>
                                    <Button
                                      type="button"
                                      variant={maintenanceDuration === "6months" ? "default" : "outline"}
                                      onClick={() => setMaintenanceDuration("6months")}
                                      className="h-auto flex-col items-start p-3"
                                    >
                                      <span className="font-semibold">6 mois</span>
                                      <span className="text-lg font-bold">{maintenance.monthlyPrice6Months}€/mois</span>
                                    </Button>
                                    <Button
                                      type="button"
                                      variant={maintenanceDuration === "12months" ? "default" : "outline"}
                                      onClick={() => setMaintenanceDuration("12months")}
                                      className="h-auto flex-col items-start p-3"
                                    >
                                      <span className="font-semibold">12 mois</span>
                                      <span className="text-lg font-bold">{maintenance.monthlyPrice12Months}€/mois</span>
                                      <span className="text-xs text-muted-foreground">Économie {maintenance.monthlyPrice - maintenance.monthlyPrice12Months}€/mois</span>
                                    </Button>
                                    <Button
                                      type="button"
                                      variant={maintenanceDuration === "24months" ? "default" : "outline"}
                                      onClick={() => setMaintenanceDuration("24months")}
                                      className="h-auto flex-col items-start p-3"
                                    >
                                      <span className="font-semibold">24 mois</span>
                                      <span className="text-lg font-bold">{maintenance.monthlyPrice24Months}€/mois</span>
                                      <span className="text-xs text-muted-foreground">Économie {maintenance.monthlyPrice - maintenance.monthlyPrice24Months}€/mois</span>
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>

                    <Card className="p-4 bg-muted/20 border-border">
                      <p className="text-sm text-muted-foreground text-center">
                        💡 Vous pouvez aussi choisir de ne pas prendre de maintenance maintenant
                      </p>
                    </Card>
                  </>
                ) : (
                  <Card className="p-6 bg-muted/20 border-border">
                    <p className="text-center text-muted-foreground">Aucune offre de maintenance disponible</p>
                  </Card>
                )}

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => setStep("form")}
                    className="flex-1 h-12 bg-gradient-to-r from-primary to-teal-400 hover:from-primary/90 hover:to-teal-400/90 text-white font-semibold shadow-lg"
                  >
                    Continuer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === "form" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Button
                  variant="ghost"
                  onClick={() => setStep("maintenance")}
                  className="mb-4 text-muted-foreground hover:text-foreground"
                >
                  ← Retour
                </Button>
                <OrderForm
                  selectedOffer={offer}
                  selectedAdditionalOptions={selectedAdditionalOptions}
                  selectedMaintenance={selectedMaintenance}
                  maintenanceDuration={maintenanceDuration}
                  pricing={pricing}
                  onReadyToSubmit={handleFormReadyToSubmit}
                  onSubmissionSuccess={handleSubmissionSuccess}
                />
              </motion.div>
            )}

            {step === "captcha" && (
              <motion.div
                key="captcha"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 rounded-full bg-primary/20">
                    <CheckCircle className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">Vérification de sécurité</h3>
                    <p className="text-sm text-muted-foreground">Dernière étape avant l'envoi</p>
                  </div>
                </div>

                <CaptchaChallenge
                  onSuccess={handleCaptchaSuccess}
                  onError={() => {
                    setStep("form");
                  }}
                />
              </motion.div>
            )}

            {step === "success" && quoteRequestId && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6 py-8"
              >
                {/* Success Header */}
                <div className="text-center space-y-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary to-teal-400 mb-4"
                  >
                    <PartyPopper className="w-10 h-10 text-white" />
                  </motion.div>
                  
                  <h3 className="text-3xl font-bold text-foreground">
                    Demande envoyée avec succès !
                  </h3>
                  
                  <p className="text-muted-foreground text-lg">
                    Votre demande a bien été enregistrée sous le numéro
                  </p>
                  
                  <Card className="inline-block p-4 bg-primary/10 border-primary/30">
                    <code className="text-2xl font-mono font-bold text-primary">
                      #{quoteRequestId.slice(0, 8).toUpperCase()}
                    </code>
                  </Card>
                </div>

                {/* Summary Card */}
                <Card className="p-6 bg-card border-border">
                  <h4 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    Récapitulatif de votre demande
                  </h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-border">
                      <span className="text-muted-foreground">Offre sélectionnée</span>
                      <span className="font-semibold text-foreground">{offer.name}</span>
                    </div>
                    
                    {selectedAdditionalOptions.length > 0 && (
                      <div className="py-2 border-b border-border">
                        <span className="text-muted-foreground block mb-2">Options supplémentaires</span>
                        <ul className="space-y-1 ml-4">
                          {selectedAdditionalOptions.map((opt) => (
                            <li key={opt.id} className="text-sm text-foreground">• {opt.name}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {selectedMaintenance && (
                      <div className="flex justify-between py-2 border-b border-border">
                        <span className="text-muted-foreground">Maintenance</span>
                        <span className="font-semibold text-foreground">{selectedMaintenance.name}</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between py-2 border-b border-border">
                      <span className="text-muted-foreground">Installation</span>
                      <span className="font-bold text-lg text-primary">{pricing.setup}€</span>
                    </div>
                    
                    <div className="flex justify-between py-2">
                      <span className="text-muted-foreground">Mensuel</span>
                      <span className="font-bold text-lg text-primary">{pricing.monthly}€/mois</span>
                    </div>
                  </div>
                </Card>

                {/* Next Steps */}
                <Card className="p-6 bg-gradient-to-br from-primary/5 to-teal-400/5 border-primary/20">
                  <h4 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Prochaines étapes
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        1
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">Analyse de votre demande</p>
                        <p className="text-sm text-muted-foreground">Notre équipe étudie votre projet en détail</p>
                        <p className="text-xs text-muted-foreground mt-1">⏱️ Sous 24 heures</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        2
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">Devis personnalisé</p>
                        <p className="text-sm text-muted-foreground">Vous recevrez un devis détaillé par email</p>
                        <p className="text-xs text-muted-foreground mt-1">⏱️ 24-48 heures</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        3
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">Rendez-vous téléphonique</p>
                        <p className="text-sm text-muted-foreground">Un entretien pour affiner les détails de votre projet</p>
                        <p className="text-xs text-muted-foreground mt-1">⏱️ À convenir ensemble</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        4
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">Démarrage du projet</p>
                        <p className="text-sm text-muted-foreground">Lancement de la conception et développement</p>
                        <p className="text-xs text-muted-foreground mt-1">🚀 Après validation</p>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Contact Info */}
                <Card className="p-6 bg-card border-border">
                  <h4 className="text-lg font-semibold text-foreground mb-4">
                    Besoin d'aide ?
                  </h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Mail className="w-5 h-5 text-primary" />
                      <a href="mailto:contact@agencehds.fr" className="hover:text-primary transition-colors">
                        contact@agencehds.fr
                      </a>
                    </div>
                    
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Phone className="w-5 h-5 text-primary" />
                      <a href="tel:+33123456789" className="hover:text-primary transition-colors">
                        +33 1 23 45 67 89
                      </a>
                    </div>
                  </div>
                </Card>

                {/* Close Button */}
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleCloseDialog}
                    className="flex-1 h-12 bg-gradient-to-r from-primary to-teal-400 hover:from-primary/90 hover:to-teal-400/90 text-white font-semibold shadow-lg"
                  >
                    Fermer
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
};
