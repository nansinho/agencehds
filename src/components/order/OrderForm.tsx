import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Offer } from "@/data/offers";
import { Loader2, Check, ArrowRight, ArrowLeft, Building2, User, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { Progress } from "@/components/ui/progress";
import { CompanySearch } from "./CompanySearch";

const quoteSchema = z.object({
  // Step 1: Company info
  companyName: z.string().trim().min(2, "Le nom de l'entreprise est requis").max(200),
  contactName: z.string().trim().min(2, "Votre nom est requis").max(100),
  contactEmail: z.string().trim().email("Email invalide").max(255),
  contactPhone: z.string().trim().max(20).optional(),
  websiteUrl: z.string().trim().optional().refine(
    (val) => !val || val === '' || /^https?:\/\/.+/.test(val),
    "URL invalide (doit commencer par http:// ou https://)"
  ),
  companySize: z.string().optional(),
  // Step 2: Project details
  projectDescription: z.string().trim().min(10, "Décrivez votre projet (minimum 10 caractères)").max(1000),
  desiredDeadline: z.string().optional(),
  estimatedBudget: z.string().optional(),
});

interface OrderFormProps {
  selectedOffer: Offer;
  selectedAdditionalOptions?: any[];
  selectedMaintenance?: any;
  maintenanceDuration?: string;
  pricing: {
    setup: number;
    monthly: number;
    firstPayment: number;
  };
  selectedOptions?: string[]; // Legacy support for Commander.tsx
  onReadyToSubmit?: (submitCallback: () => void, requestData: any) => void;
  onSubmissionSuccess?: (quoteId: string) => void;
}

export const OrderForm = ({ 
  selectedOffer, 
  selectedAdditionalOptions = [], 
  selectedMaintenance = null,
  maintenanceDuration = "monthly",
  pricing,
  selectedOptions = [],
  onReadyToSubmit,
  onSubmissionSuccess
}: OrderFormProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1
    companyName: "",
    companySiret: "",
    companyAddress: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    websiteUrl: "",
    companySize: "",
    // Step 2
    projectDescription: "",
    desiredDeadline: "",
    estimatedBudget: "",
  });

  const totalSteps = 3;
  const progress = (currentStep / totalSteps) * 100;

  const validateStep = (step: number): boolean => {
    try {
      if (step === 1) {
        quoteSchema.pick({
          companyName: true,
          contactName: true,
          contactEmail: true,
        }).parse(formData);
      } else if (step === 2) {
        quoteSchema.pick({
          projectDescription: true,
        }).parse(formData);
      }
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Erreur de validation",
          description: error.errors[0].message,
          variant: "destructive"
        });
      }
      return false;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

const sendQuoteConfirmationEmail = async (quoteData: any, quoteId: string) => {
    try {
      console.log('[OrderForm] Sending confirmation email for quote:', quoteId);
      
      const { data: siteSettings, error: settingsError } = await supabase
        .from('site_settings')
        .select('setting_value')
        .eq('setting_key', 'site_info')
        .single();

      if (settingsError) {
        console.error('[OrderForm] Error fetching site settings:', settingsError);
      }

      const settingValue = siteSettings?.setting_value as { adminEmail?: string } | null;
      const adminEmail = settingValue?.adminEmail || 'contact@hds.agency';

      console.log('[OrderForm] Invoking send-quote-confirmation function...');
      
      const { data, error } = await supabase.functions.invoke('send-quote-confirmation', {
        body: {
          quoteId: quoteId,
          contactEmail: quoteData.contact_email,
          contactName: quoteData.contact_name,
          companyName: quoteData.company_name,
          offerName: quoteData.offer_name,
          setupPrice: quoteData.setup_price,
          monthlyPrice: quoteData.monthly_price,
          totalEstimate: quoteData.total_estimate,
          selectedOptions: quoteData.selected_options,
          adminEmail: adminEmail
        }
      });
      
      if (error) {
        console.error('[OrderForm] Edge function error:', error);
      } else {
        console.log('[OrderForm] Confirmation emails sent successfully:', data);
      }
    } catch (emailError) {
      console.error('[OrderForm] Error sending confirmation emails:', emailError);
      // Don't fail the whole operation if email fails
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) return;

    // On last step, trigger captcha if handler exists
    if (currentStep === totalSteps && onReadyToSubmit) {
      const validation = quoteSchema.safeParse(formData);
      if (!validation.success) {
        const firstError = validation.error.errors[0];
        toast({
          title: "Erreur de validation",
          description: firstError.message,
          variant: "destructive"
        });
        return;
      }

      const submitCallback = async () => {
        console.log('[OrderForm] Starting submission callback...');
        setLoading(true);
        try {
          const selectedOptionsData = {
            additionalOptions: selectedAdditionalOptions.map(opt => ({
              id: opt.id,
              name: opt.name,
              setupPrice: opt.setupPrice,
              monthlyPrice: opt.monthlyPrice
            })),
            maintenance: selectedMaintenance ? {
              id: selectedMaintenance.id,
              name: selectedMaintenance.name,
              duration: maintenanceDuration,
              monthlyPrice: selectedMaintenance[`monthlyPrice${maintenanceDuration === 'monthly' ? '' : maintenanceDuration === '6months' ? '6Months' : maintenanceDuration === '12months' ? '12Months' : '24Months'}`]
            } : null,
            legacyOptions: selectedOptions // For backward compatibility
          };

          console.log('[OrderForm] Inserting quote request into database...', {
            company_name: validation.data.companyName,
            contact_email: validation.data.contactEmail,
            offer_type: selectedOffer.id,
          });

          // Use RPC function to bypass RLS issues
          const { data: quoteId, error } = await supabase.rpc('create_quote_request', {
            p_company_name: validation.data.companyName,
            p_contact_name: validation.data.contactName,
            p_contact_email: validation.data.contactEmail,
            p_contact_phone: validation.data.contactPhone || null,
            p_website_url: validation.data.websiteUrl || null,
            p_company_size: validation.data.companySize || null,
            p_offer_type: selectedOffer.id,
            p_offer_name: selectedOffer.name,
            p_selected_options: selectedOptionsData,
            p_project_description: validation.data.projectDescription,
            p_desired_deadline: validation.data.desiredDeadline || null,
            p_estimated_budget: validation.data.estimatedBudget || null,
            p_setup_price: pricing.setup,
            p_monthly_price: pricing.monthly,
            p_total_estimate: pricing.firstPayment,
            p_referrer: document.referrer || null,
            p_user_agent: navigator.userAgent || null
          });

          if (error) {
            console.error('[OrderForm] Database insert error:', error);
            throw error;
          }
          
          console.log('[OrderForm] Quote request created successfully:', quoteId);

          // Send confirmation emails
          await sendQuoteConfirmationEmail({
            contact_email: validation.data.contactEmail,
            contact_name: validation.data.contactName,
            company_name: validation.data.companyName,
            offer_name: selectedOffer.name,
            setup_price: pricing.setup,
            monthly_price: pricing.monthly,
            total_estimate: pricing.firstPayment,
            selected_options: selectedOptionsData
          }, quoteId);

          // Call success handler with quote ID
          if (onSubmissionSuccess && quoteId) {
            onSubmissionSuccess(quoteId);
          } else {
            toast({
              title: "Demande envoyée !",
              description: "Nous vous contacterons dans les plus brefs délais.",
            });
          }

          // Reset form
          setFormData({
            companyName: "",
            companySiret: "",
            companyAddress: "",
            contactName: "",
            contactEmail: "",
            contactPhone: "",
            websiteUrl: "",
            companySize: "",
            projectDescription: "",
            desiredDeadline: "",
            estimatedBudget: "",
          });
          setCurrentStep(1);
          
        } catch (error: any) {
          console.error('[OrderForm] Error creating quote request:', error);
          toast({
            title: "Erreur",
            description: error.message || "Une erreur est survenue lors de l'envoi de votre demande",
            variant: "destructive"
          });
        } finally {
          setLoading(false);
        }
      };

      onReadyToSubmit(submitCallback, formData);
      return;
    }

    // If no captcha handler (legacy mode), submit directly
    if (currentStep === totalSteps && !onReadyToSubmit) {
      setLoading(true);
      try {
        const validation = quoteSchema.safeParse(formData);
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

        // Use RPC function to bypass RLS issues
        const { data: quoteId, error } = await supabase.rpc('create_quote_request', {
          p_company_name: validation.data.companyName,
          p_contact_name: validation.data.contactName,
          p_contact_email: validation.data.contactEmail,
          p_contact_phone: validation.data.contactPhone || null,
          p_website_url: validation.data.websiteUrl || null,
          p_company_size: validation.data.companySize || null,
          p_offer_type: selectedOffer.id,
          p_offer_name: selectedOffer.name,
          p_selected_options: selectedOptions,
          p_project_description: validation.data.projectDescription,
          p_desired_deadline: validation.data.desiredDeadline || null,
          p_estimated_budget: validation.data.estimatedBudget || null,
          p_setup_price: pricing.setup,
          p_monthly_price: pricing.monthly,
          p_total_estimate: pricing.firstPayment,
          p_referrer: document.referrer || null,
          p_user_agent: navigator.userAgent || null
        });

        if (error) throw error;

        // Send confirmation emails
        await sendQuoteConfirmationEmail({
          contact_email: validation.data.contactEmail,
          contact_name: validation.data.contactName,
          company_name: validation.data.companyName,
          offer_name: selectedOffer.name,
          setup_price: pricing.setup,
          monthly_price: pricing.monthly,
          total_estimate: pricing.firstPayment,
          selected_options: selectedOptions
        }, quoteId);

        toast({
          title: "Demande envoyée !",
          description: "Nous vous contacterons dans les plus brefs délais.",
        });

        setFormData({
          companyName: "",
          companySiret: "",
          companyAddress: "",
          contactName: "",
          contactEmail: "",
          contactPhone: "",
          websiteUrl: "",
          companySize: "",
          projectDescription: "",
          desiredDeadline: "",
          estimatedBudget: "",
        });
        setCurrentStep(1);
        
        } catch (error: any) {
          console.error('[OrderForm] Error creating quote request (legacy):', error);
          toast({
            title: "Erreur",
            description: error.message || "Une erreur est survenue lors de l'envoi de votre demande",
            variant: "destructive"
          });
        } finally {
        setLoading(false);
      }
      return;
    }

    handleNext();
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-full bg-primary/20">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Informations entreprise</h3>
                <p className="text-sm text-gray-400">Parlez-nous de votre entreprise</p>
              </div>
            </div>

            <CompanySearch
              onCompanySelect={(company) => {
                setFormData({
                  ...formData,
                  companyName: company.name,
                  companySiret: company.siret,
                  companyAddress: `${company.address} ${company.postalCode} ${company.city}`.trim(),
                });
              }}
            />

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="companyName" className="text-foreground font-medium mb-2 block">
                  Nom de l'entreprise <span className="text-primary">*</span>
                </Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="bg-background border-border text-foreground focus:border-primary h-12"
                  placeholder="Votre Entreprise SARL"
                  required
                />
              </div>

              <div>
                <Label htmlFor="companySiret" className="text-foreground font-medium mb-2 block">
                  SIRET
                </Label>
                <Input
                  id="companySiret"
                  value={formData.companySiret}
                  onChange={(e) => setFormData({ ...formData, companySiret: e.target.value })}
                  className="bg-background border-border text-foreground focus:border-primary h-12"
                  placeholder="123 456 789 00010"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="companyAddress" className="text-foreground font-medium mb-2 block">
                Adresse de l'entreprise
              </Label>
              <Input
                id="companyAddress"
                value={formData.companyAddress}
                onChange={(e) => setFormData({ ...formData, companyAddress: e.target.value })}
                className="bg-background border-border text-foreground focus:border-primary h-12"
                placeholder="123 Rue Example, 75001 Paris"
              />
            </div>

            <div>
              <Label htmlFor="contactName" className="text-foreground font-medium mb-2 block">
                Nom du contact <span className="text-primary">*</span>
              </Label>
              <Input
                id="contactName"
                value={formData.contactName}
                onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                className="bg-background border-border text-foreground focus:border-primary h-12"
                placeholder="Jean Dupont"
                required
              />
            </div>

            <div>
              <Label htmlFor="contactEmail" className="text-foreground font-medium mb-2 block">
                Email professionnel <span className="text-primary">*</span>
              </Label>
              <Input
                id="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                className="bg-background border-border text-foreground focus:border-primary h-12"
                placeholder="contact@entreprise.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="contactPhone" className="text-foreground font-medium mb-2 block">
                Téléphone
              </Label>
              <Input
                id="contactPhone"
                type="tel"
                value={formData.contactPhone}
                onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                className="bg-background border-border text-foreground focus:border-primary h-12"
                placeholder="06 12 34 56 78"
              />
            </div>

            <div>
              <Label htmlFor="websiteUrl" className="text-foreground font-medium mb-2 block">
                Site web actuel (si existant)
              </Label>
              <Input
                id="websiteUrl"
                type="url"
                value={formData.websiteUrl}
                onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                className="bg-background border-border text-foreground focus:border-primary h-12"
                placeholder="https://votre-site.com"
              />
            </div>

            <div>
              <Label htmlFor="companySize" className="text-foreground font-medium mb-2 block">
                Taille de l'entreprise
              </Label>
              <select
                id="companySize"
                value={formData.companySize}
                onChange={(e) => setFormData({ ...formData, companySize: e.target.value })}
                className="w-full h-12 bg-background border border-border text-foreground rounded-md px-3 focus:border-primary focus:outline-none"
              >
                <option value="">Sélectionnez</option>
                <option value="1-10">1-10 employés</option>
                <option value="11-50">11-50 employés</option>
                <option value="51-200">51-200 employés</option>
                <option value="200+">200+ employés</option>
              </select>
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-full bg-primary/20">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground">Détails du projet</h3>
                <p className="text-sm text-muted-foreground">Décrivez-nous vos besoins</p>
              </div>
            </div>

            <div>
              <Label htmlFor="projectDescription" className="text-foreground font-medium mb-2 block">
                Description du projet <span className="text-primary">*</span>
              </Label>
              <Textarea
                id="projectDescription"
                value={formData.projectDescription}
                onChange={(e) => setFormData({ ...formData, projectDescription: e.target.value })}
                className="bg-background border-border text-foreground focus:border-primary min-h-[150px]"
                placeholder="Décrivez votre projet, vos objectifs, fonctionnalités souhaitées..."
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Minimum 10 caractères
              </p>
            </div>

            <div>
              <Label htmlFor="desiredDeadline" className="text-foreground font-medium mb-2 block">
                Délai souhaité
              </Label>
              <select
                id="desiredDeadline"
                value={formData.desiredDeadline}
                onChange={(e) => setFormData({ ...formData, desiredDeadline: e.target.value })}
                className="w-full h-12 bg-background border border-border text-foreground rounded-md px-3 focus:border-primary focus:outline-none"
              >
                <option value="">Sélectionnez</option>
                <option value="urgent">Urgent (moins d'un mois)</option>
                <option value="1-3-months">1-3 mois</option>
                <option value="3-6-months">3-6 mois</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>

            <div>
              <Label htmlFor="estimatedBudget" className="text-foreground font-medium mb-2 block">
                Budget estimé
              </Label>
              <select
                id="estimatedBudget"
                value={formData.estimatedBudget}
                onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
                className="w-full h-12 bg-background border border-border text-foreground rounded-md px-3 focus:border-primary focus:outline-none"
              >
                <option value="">Sélectionnez</option>
                <option value="<5000">Moins de 5 000€</option>
                <option value="5000-10000">5 000€ - 10 000€</option>
                <option value="10000-25000">10 000€ - 25 000€</option>
                <option value="25000+">Plus de 25 000€</option>
              </select>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-full bg-primary/20">
                <Check className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground">Récapitulatif</h3>
                <p className="text-sm text-muted-foreground">Vérifiez vos informations</p>
              </div>
            </div>

            <div className="bg-background border border-border p-6 rounded-lg space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-2">Entreprise</h4>
                <p className="text-foreground font-semibold">{formData.companyName}</p>
                {formData.companySiret && (
                  <p className="text-muted-foreground text-sm">SIRET: {formData.companySiret}</p>
                )}
                {formData.companyAddress && (
                  <p className="text-muted-foreground text-sm">{formData.companyAddress}</p>
                )}
                <p className="text-muted-foreground text-sm mt-2">{formData.contactName}</p>
                <p className="text-muted-foreground text-sm">{formData.contactEmail}</p>
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="text-sm font-semibold text-muted-foreground mb-2">Offre sélectionnée</h4>
                <p className="text-foreground font-semibold">{selectedOffer.name}</p>
                <p className="text-muted-foreground text-sm">{selectedOffer.description}</p>
              </div>

              {selectedAdditionalOptions.length > 0 && (
                <div className="border-t border-border pt-4">
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2">Options supplémentaires</h4>
                  <ul className="space-y-1">
                    {selectedAdditionalOptions.map((option, index) => (
                      <li key={index} className="text-muted-foreground text-sm">
                        • {option.name}
                        {option.setupPrice > 0 && ` (+${option.setupPrice}€)`}
                        {option.monthlyPrice > 0 && ` (+${option.monthlyPrice}€/mois)`}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedMaintenance && (
                <div className="border-t border-border pt-4">
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2">Maintenance</h4>
                  <p className="text-muted-foreground text-sm">
                    {selectedMaintenance.name} - {maintenanceDuration === 'monthly' ? 'Sans engagement' : maintenanceDuration === '6months' ? '6 mois' : maintenanceDuration === '12months' ? '12 mois' : '24 mois'}
                  </p>
                </div>
              )}

              <div className="border-t border-border pt-4">
                <h4 className="text-sm font-semibold text-muted-foreground mb-2">Tarification estimée</h4>
                <div className="space-y-1">
                  <p className="text-foreground">Frais d'installation: <span className="font-semibold">{pricing.setup}€</span></p>
                  <p className="text-foreground">Mensuel: <span className="font-semibold">{pricing.monthly}€/mois</span></p>
                  <p className="text-primary text-lg font-bold mt-2">Premier paiement: {pricing.firstPayment}€</p>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="text-sm font-semibold text-muted-foreground mb-2">Description du projet</h4>
                <p className="text-muted-foreground text-sm">{formData.projectDescription}</p>
              </div>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="border-border bg-card">
        <CardContent className="p-6">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Étape {currentStep} sur {totalSteps}</span>
              <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {renderStep()}
            </AnimatePresence>

            <div className="flex gap-3 pt-4 border-t border-border">
              {currentStep > 1 && (
                <Button
                  type="button"
                  onClick={handleBack}
                  variant="outline"
                  className="flex-1 h-12"
                  disabled={loading}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Précédent
                </Button>
              )}

              {currentStep < totalSteps ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-semibold"
                  disabled={loading}
                >
                  Suivant
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-primary to-teal-400 hover:from-primary/90 hover:to-teal-400/90 text-white h-12 font-semibold shadow-lg"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Envoyer la demande
                    </>
                  )}
                </Button>
              )}
            </div>

            <p className="text-xs text-gray-400 text-center leading-relaxed">
              🔒 Vos informations sont sécurisées<br/>
              Nous vous contacterons dans les plus brefs délais
            </p>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};