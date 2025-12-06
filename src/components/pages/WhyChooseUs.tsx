import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { CheckCircle2, Phone, Mail, Users, Award, Zap, Shield, HeartHandshake, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface WhyChooseUsProps {
  cityName: string;
}

const WhyChooseUs = ({ cityName }: WhyChooseUsProps) => {
  const benefits = [
    {
      icon: Users,
      title: "Équipe Locale",
      description: "Une équipe basée en France, réactive et disponible pour des rendez-vous en présentiel",
    },
    {
      icon: Award,
      title: "Expertise Reconnue",
      description: "Plus de 10 ans d'expérience et des centaines de projets réussis dans tous les secteurs",
    },
    {
      icon: Zap,
      title: "Technologies Modernes",
      description: "React, Next.js, WordPress, IA - nous utilisons les meilleures technologies du marché",
    },
    {
      icon: Shield,
      title: "Sécurité Garantie",
      description: "SSL, sauvegardes quotidiennes, protection contre les attaques et conformité RGPD",
    },
    {
      icon: HeartHandshake,
      title: "Accompagnement Sur Mesure",
      description: "Un chef de projet dédié, des formations et un support continu après livraison",
    },
    {
      icon: TrendingUp,
      title: "Résultats Mesurables",
      description: "Tableaux de bord analytics, rapports mensuels et optimisation continue des performances",
    },
  ];

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left - Benefits */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
              Pourquoi Nous Choisir
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Votre Succès Digital à <span className="text-gradient">{cityName}</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
              Notre équipe d'experts vous accompagne dans tous vos projets digitaux avec une approche personnalisée et des résultats concrets.
            </p>

            <div className="grid sm:grid-cols-2 gap-6">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-4"
                >
                  <div className="bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground mb-1">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{benefit.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right - CTA Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Card className="bg-gradient-to-br from-primary via-primary to-primary/80 border-0 p-10 shadow-2xl shadow-primary/20 relative overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative z-10">
                <h3 className="text-3xl font-bold text-primary-foreground mb-4">
                  Prêt à lancer votre projet ?
                </h3>
                <p className="text-primary-foreground/90 mb-8 text-lg leading-relaxed">
                  Contactez-nous pour un devis gratuit et personnalisé. Notre équipe vous répond sous 24h.
                </p>
                
                <div className="space-y-4">
                  <Button asChild className="w-full bg-white text-primary hover:bg-white/90 font-semibold h-14 text-lg">
                    <Link to="/contact">
                      <Mail className="mr-3 h-5 w-5" />
                      Demander un devis gratuit
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full border-white/30 text-primary-foreground hover:bg-white/10 h-14 text-lg">
                    <a href="tel:+33612345678">
                      <Phone className="mr-3 h-5 w-5" />
                      Nous appeler
                    </a>
                  </Button>
                </div>

                <div className="mt-8 pt-8 border-t border-white/20">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/30 flex items-center justify-center">
                          <span className="text-xs font-bold text-primary-foreground">{String.fromCharCode(65 + i)}</span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="font-semibold text-primary-foreground">+200 clients satisfaits</div>
                      <div className="text-sm text-primary-foreground/80">à travers toute la France</div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
