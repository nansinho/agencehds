import { ArrowRight, Palette, Code, Layout, Image, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const ServicesSection = () => {
  const services = [
    {
      icon: Code,
      title: "Sites Web avec IA",
      description: "Créez des sites web intelligents propulsés par l'IA avec des fonctionnalités avancées comme les chatbots, la personnalisation et l'automatisation.",
    },
    {
      icon: Palette,
      title: "Branding",
      description: "Créez une identité de marque puissante qui résonne avec votre audience et se démarque sur le marché.",
    },
    {
      icon: Layout,
      title: "Design UI/UX",
      description: "Concevez des expériences utilisateur intuitives et engageantes qui ravissent vos clients.",
    },
    {
      icon: Image,
      title: "Design Graphique",
      description: "Créez des assets visuels époustouflants qui communiquent efficacement votre message de marque.",
    },
    {
      icon: Search,
      title: "SEO",
      description: "Optimisez votre présence en ligne pour un meilleur classement et toucher plus de clients potentiels.",
    },
  ];

  return (
    <section 
      id="services" 
      className="py-32 section-dark"
      aria-labelledby="services-heading"
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-20">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            NOS SERVICES
          </span>
          <div className="mt-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <h2 
              id="services-heading" 
              className="text-4xl md:text-5xl font-extrabold text-white max-w-xl leading-tight"
            >
              Quels <span className="text-gradient font-extrabold">Services</span> Nous Offrons
            </h2>
            <p className="text-gray-400 max-w-lg">
              Nous fournissons des solutions digitales complètes adaptées aux besoins de votre entreprise, de la stratégie à l'exécution.
            </p>
          </div>
        </div>

        {/* Services Grid */}
        <div className="space-y-10" role="list" aria-label="Liste de nos services">
          {services.map((service, index) => (
            <Link key={index} to="/services">
              <motion.div
                whileHover={{ x: 10 }}
                transition={{ duration: 0.3 }}
                role="listitem"
              >
                <Card
                  className="bg-navy-medium border-navy-light hover:border-primary/50 transition-all duration-300 group cursor-pointer overflow-hidden"
                  role="article"
                  aria-label={`Service: ${service.title}`}
                >
                <div className="flex flex-col md:flex-row md:items-center justify-between p-8 gap-6 relative">
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                  <div className="flex items-start gap-6 flex-1 relative z-10">
                    <motion.div 
                      className="w-16 h-16 rounded-full bg-navy-light flex items-center justify-center group-hover:bg-primary transition-colors"
                      whileHover={{ rotate: 360, scale: 1.1 }}
                      transition={{ duration: 0.5 }}
                    >
                      <service.icon className="text-primary group-hover:text-white transition-colors" size={28} />
                    </motion.div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-white mb-2">{service.title}</h3>
                      <p className="text-gray-400">{service.description}</p>
                    </div>
                  </div>
                  <div className="md:ml-auto relative z-10">
                    <motion.div 
                      className="w-12 h-12 rounded-full border-2 border-navy-light group-hover:border-primary flex items-center justify-center transition-colors"
                      whileHover={{ x: 5 }}
                    >
                      <ArrowRight className="text-gray-400 group-hover:text-primary transition-colors" />
                    </motion.div>
                  </div>
                </div>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
