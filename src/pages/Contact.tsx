import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, MapPin, Send, Clock, Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import Breadcrumb from "@/components/Breadcrumb";
import PageHero from "@/components/PageHero";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { supabase } from "@/integrations/supabase/client";
import CaptchaChallenge from "@/components/CaptchaChallenge";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(100),
  email: z.string().trim().email("Email invalide").max(255),
  phone: z.string().trim().optional(),
  subject: z.string().trim().min(3, "Le sujet doit contenir au moins 3 caractères").max(200),
  message: z.string().trim().min(10, "Le message doit contenir au moins 10 caractères").max(2000)
});

const subjectOptions = [
  { value: "Demande de devis", label: "Demande de devis" },
  { value: "Question technique", label: "Question technique" },
  { value: "Support client", label: "Support client" },
  { value: "Partenariat", label: "Partenariat" },
  { value: "Réclamation", label: "Réclamation" },
  { value: "Autre", label: "Autre" }
];

const Contact = () => {
  const { toast } = useToast();
  const { settings } = useSiteSettings();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [showCaptcha, setShowCaptcha] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const submitForm = async () => {
    setIsSubmitting(true);
    
    try {
      const validatedData = contactSchema.parse(formData);

      // Save to database
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          name: validatedData.name,
          email: validatedData.email,
          phone: validatedData.phone || null,
          subject: validatedData.subject,
          message: validatedData.message,
          status: 'unread'
        });

      if (error) throw error;

      // Send emails via edge function
      try {
        const { error: emailError } = await supabase.functions.invoke('send-contact-email', {
          body: {
            name: validatedData.name,
            email: validatedData.email,
            phone: validatedData.phone || null,
            subject: validatedData.subject,
            message: validatedData.message,
            adminEmail: settings.contactEmail
          }
        });

        if (emailError) {
          console.error('Error sending emails:', emailError);
        }
      } catch (emailError) {
        console.error('Error calling email function:', emailError);
      }

      toast({
        title: "Message envoyé !",
        description: "Nous vous répondrons dans les plus brefs délais.",
      });

      // Reset form
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
      });
      setCaptchaVerified(false);
      setShowCaptcha(false);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'envoi du message.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      // Validate form data
      contactSchema.parse(formData);
      
      // Show captcha if not verified yet
      if (!captchaVerified) {
        setShowCaptcha(true);
        return;
      }
      
      await submitForm();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            fieldErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(fieldErrors);
        
        toast({
          title: "Erreur de validation",
          description: "Veuillez vérifier les champs du formulaire.",
          variant: "destructive"
        });
      }
    }
  };

  const contactInfo = [
    {
      icon: <Mail className="w-6 h-6" />,
      title: "Email",
      content: settings.contactEmail || "contact@agencehds.fr",
      link: `mailto:${settings.contactEmail || "contact@agencehds.fr"}`
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: "Téléphone",
      content: settings.phone || "+33 6 00 00 00 00",
      link: `tel:${(settings.phone || "").replace(/\s/g, '')}`
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Localisation",
      content: settings.address || "France",
      link: null
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Horaires",
      content: "Lun-Ven: 9h-18h",
      link: null
    }
  ];

  return (
    <>
      <UniversalSEO 
        title="Contact & Devis Gratuit | Agence HDS"
        description="Contactez-nous pour un devis gratuit. Agence HDS, spécialiste en développement web et IA. Réponse sous 24h garantie."
      />
      <StructuredData type="localBusiness" />
      <StructuredData type="organization" />
      <div className="min-h-screen bg-navy-dark">
        <Header />
        <Breadcrumb />
      
      <PageHero
        title={{ white: "Contactez", gradient: "Nous" }}
        subtitle="Une question ? Un projet ? Notre équipe est là pour vous répondre"
        icon={<Mail className="w-16 h-16 text-primary" />}
      />

      <main className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-12 max-w-7xl mx-auto">
            {/* Contact Info */}
            <div className="lg:col-span-1 space-y-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="text-2xl font-bold text-white mb-6">
                  Informations de contact
                </h2>
              </motion.div>

              {contactInfo.map((info, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                  <motion.div
                    whileHover={{ x: 5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="bg-navy-medium border-navy-light hover:border-primary/50 transition-colors">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-primary">
                            {info.icon}
                          </div>
                          <div>
                            <h3 className="text-white font-semibold mb-1">{info.title}</h3>
                            {info.link ? (
                              <a 
                                href={info.link} 
                                className="text-gray-400 hover:text-primary transition-colors"
                              >
                                {info.content}
                              </a>
                            ) : (
                              <p className="text-gray-400">{info.content}</p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </motion.div>
              ))}

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <Card className="bg-gradient-to-br from-primary/20 to-transparent border-primary/30">
                  <CardContent className="p-6">
                    <h3 className="text-white font-bold mb-2">Réponse rapide</h3>
                    <p className="text-gray-400 text-sm">
                      Nous nous engageons à vous répondre sous 24h ouvrées maximum.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="bg-navy-medium border-navy-light">
                  <CardContent className="p-8">
                    <h2 className="text-2xl font-bold text-white mb-6">
                      Envoyez-nous un message
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="name" className="text-white mb-2 block">
                            Nom complet <span className="text-primary">*</span>
                          </Label>
                          <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Jean Dupont"
                            className={`bg-navy-dark border-navy-light text-white ${
                              errors.name ? 'border-red-500' : ''
                            }`}
                          />
                          {errors.name && (
                            <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="email" className="text-white mb-2 block">
                            Email <span className="text-primary">*</span>
                          </Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="jean.dupont@email.com"
                            className={`bg-navy-dark border-navy-light text-white ${
                              errors.email ? 'border-red-500' : ''
                            }`}
                          />
                          {errors.email && (
                            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="phone" className="text-white mb-2 block">
                            Téléphone
                          </Label>
                          <Input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+33 6 00 00 00 00"
                            className="bg-navy-dark border-navy-light text-white"
                          />
                        </div>

                        <div>
                          <Label htmlFor="subject" className="text-white mb-2 block">
                            Sujet <span className="text-primary">*</span>
                          </Label>
                          <Select
                            value={formData.subject}
                            onValueChange={(value) => {
                              setFormData(prev => ({ ...prev, subject: value }));
                              if (errors.subject) {
                                setErrors(prev => ({ ...prev, subject: "" }));
                              }
                            }}
                          >
                            <SelectTrigger className={`bg-navy-dark border-navy-light text-white ${
                              errors.subject ? 'border-red-500' : ''
                            }`}>
                              <SelectValue placeholder="Sélectionnez un sujet" />
                            </SelectTrigger>
                            <SelectContent>
                              {subjectOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors.subject && (
                            <p className="text-red-500 text-sm mt-1">{errors.subject}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="message" className="text-white mb-2 block">
                          Message <span className="text-primary">*</span>
                        </Label>
                        <Textarea
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="Décrivez votre projet ou votre demande..."
                          rows={6}
                          className={`bg-navy-dark border-navy-light text-white resize-none ${
                            errors.message ? 'border-red-500' : ''
                          }`}
                        />
                        {errors.message && (
                          <p className="text-red-500 text-sm mt-1">{errors.message}</p>
                        )}
                      </div>

                      {/* Captcha interactif */}
                      {showCaptcha && !captchaVerified && (
                        <AnimatePresence>
                           <CaptchaChallenge
                            onSuccess={async () => {
                              setCaptchaVerified(true);
                              setShowCaptcha(false);
                              // Soumettre automatiquement après validation
                              await submitForm();
                            }}
                            onError={(message) => {
                              toast({
                                title: "Erreur",
                                description: message,
                                variant: "destructive"
                              });
                            }}
                          />
                        </AnimatePresence>
                      )}

                      {captchaVerified && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 flex items-center gap-3"
                        >
                          <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                            <Check className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="text-white font-semibold">Vérification réussie !</p>
                            <p className="text-green-300 text-sm">Vous êtes bien humain 🎉</p>
                          </div>
                        </motion.div>
                      )}

                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          type="submit"
                          disabled={isSubmitting || showCaptcha}
                          className="w-full bg-primary hover:bg-primary/90 text-white text-lg py-6"
                        >
                          {isSubmitting ? (
                            "Envoi en cours..."
                          ) : showCaptcha ? (
                            "Complétez la vérification..."
                          ) : (
                            <>
                              <Send className="w-5 h-5 mr-2" />
                              {captchaVerified ? "✓ Envoyer le message" : "Envoyer le message"}
                            </>
                          )}
                        </Button>
                      </motion.div>

                      <p className="text-gray-500 text-sm text-center">
                        En soumettant ce formulaire, vous acceptez que vos données soient utilisées pour vous répondre.
                      </p>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </div>
      </main>

        <Footer />
      </div>
    </>
  );
};

export default Contact;
