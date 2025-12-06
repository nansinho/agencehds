import { motion } from "framer-motion";
import { Globe, Rocket, Code, Palette, Wrench, Search, ShoppingCart, Smartphone } from "lucide-react";
import { Card } from "@/components/ui/card";

interface ServicesGridProps {
  cityName: string;
}

const ServicesGrid = ({ cityName }: ServicesGridProps) => {
  const services = [
    {
      icon: Globe,
      title: "Sites Vitrines",
      description: "Des sites web modernes et performants pour présenter votre activité avec élégance",
      features: ["Design responsive", "SEO optimisé", "Formulaires de contact"],
    },
    {
      icon: ShoppingCart,
      title: "E-commerce",
      description: "Boutiques en ligne complètes pour vendre vos produits 24h/24, 7j/7",
      features: ["Paiement sécurisé", "Gestion stocks", "Click & Collect"],
    },
    {
      icon: Code,
      title: "Applications Web",
      description: "Solutions sur mesure pour digitaliser vos processus métier",
      features: ["CRM personnalisé", "Tableaux de bord", "Automatisation"],
    },
    {
      icon: Palette,
      title: "Design UX/UI",
      description: "Interfaces intuitives et expériences utilisateur mémorables",
      features: ["Maquettes créatives", "Tests utilisateurs", "Accessibilité"],
    },
    {
      icon: Wrench,
      title: "Maintenance",
      description: "Support continu et mises à jour pour garder votre site performant",
      features: ["Sauvegardes", "Mises à jour", "Support réactif"],
    },
    {
      icon: Search,
      title: "SEO Local",
      description: `Référencement optimisé pour dominer les résultats à ${cityName}`,
      features: ["Google My Business", "Contenu local", "Netlinking"],
    },
    {
      icon: Smartphone,
      title: "Applications Mobiles",
      description: "Apps natives et PWA pour accompagner vos clients partout",
      features: ["iOS & Android", "Notifications", "Mode hors-ligne"],
    },
    {
      icon: Rocket,
      title: "Performance Web",
      description: "Optimisation de la vitesse et des Core Web Vitals",
      features: ["Temps de charge <2s", "CDN global", "Cache optimisé"],
    },
  ];

  return (
    <section className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
            Nos Services
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Solutions Digitales à <span className="text-gradient">{cityName}</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Une gamme complète de services pour propulser votre présence en ligne et développer votre activité
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-card border-border p-6 h-full hover:border-primary/50 transition-all duration-300 group hover:shadow-lg hover:shadow-primary/5">
                <div className="bg-primary/10 w-14 h-14 rounded-xl flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                  <service.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{service.title}</h3>
                <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{service.description}</p>
                <ul className="space-y-2">
                  {service.features.map((feature, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesGrid;
