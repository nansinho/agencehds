import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Mail, Zap, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CTASectionProps {
  cityName: string;
  variant?: "default" | "gradient";
}

const CTASection = ({ cityName, variant = "default" }: CTASectionProps) => {
  if (variant === "gradient") {
    return (
      <section className="py-24 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/80" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        
        {/* Decorative orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-white/20 flex items-center justify-center">
              <Zap className="w-10 h-10 text-primary-foreground" />
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
              Prêt à Lancer Votre Projet à {cityName} ?
            </h2>
            <p className="text-xl text-primary-foreground/90 mb-10 max-w-2xl mx-auto leading-relaxed">
              Contactez notre équipe pour discuter de votre projet et obtenir un devis personnalisé gratuit.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold h-14 px-8 shadow-lg">
                <Link to="/contact">
                  <Mail className="mr-2 h-5 w-5" />
                  Demander un devis gratuit
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 text-primary-foreground hover:bg-white/10 h-14 px-8">
                <Link to="/tarifs">
                  Voir nos tarifs
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>

            <div className="mt-12 flex items-center justify-center gap-8 text-primary-foreground/80">
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                <span>Réponse sous 24h</span>
              </div>
              <div className="w-px h-6 bg-white/30" />
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                <span>Devis gratuit</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 bg-secondary/30 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Zap className="w-8 h-8 text-primary" />
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Prêt à Lancer Votre Projet à <span className="text-gradient">{cityName}</span> ?
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Contactez notre équipe pour discuter de votre projet et obtenir un devis personnalisé gratuit.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-14 px-8 shadow-lg shadow-primary/30">
              <Link to="/contact">
                <Mail className="mr-2 h-5 w-5" />
                Nous contacter
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-border text-foreground hover:bg-secondary h-14 px-8">
              <Link to="/tarifs">
                Voir nos tarifs
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
