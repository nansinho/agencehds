import { motion, useScroll, useTransform } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import { pageSeo } from "@/lib/seo-config";
import Breadcrumb from "@/components/Breadcrumb";
import PageHero from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { 
  Sparkles, 
  Globe, 
  Calendar, 
  Shield, 
  Zap, 
  Users, 
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Code,
  Palette,
  Rocket
} from "lucide-react";
import heroVideo from "@/assets/hero-video.mp4";
import aiChatbot from "@/assets/ai-chatbot.jpg";
import aiContent from "@/assets/ai-content.jpg";
import projectDashboard from "@/assets/project-dashboard.jpg";
import heroTeam from "@/assets/hero-team.jpg";
import { getExperienceNumber } from "@/utils/experienceCalculator";
import whyChoose from "@/assets/why-choose.jpg";
import bookingCalendar from "@/assets/booking-calendar.jpg";
import maintenanceDashboard from "@/assets/maintenance-dashboard.jpg";
import reservationSystem from "@/assets/reservation-system.webp";
import neuraliaProject from "@/assets/neuralia-project.webp";
import AnimatedParticles from "@/components/AnimatedParticles";

const LocalServicesSection = () => {
  const { data: servicePages } = useQuery({
    queryKey: ['published-service-pages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_pages')
        .select('slug, service_name, city_name, meta_description')
        .eq('statut', 'published')
        .order('city_name')
        .limit(12);
      if (error) throw error;
      return data;
    }
  });

  if (!servicePages || servicePages.length === 0) return null;

  // Group by city
  const groupedByCity = servicePages.reduce((acc, page) => {
    if (!acc[page.city_name]) acc[page.city_name] = [];
    acc[page.city_name].push(page);
    return acc;
  }, {} as Record<string, typeof servicePages>);

  return (
    <section className="py-20 bg-navy-dark">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Nos Services <span className="text-gradient">Près de Chez Vous</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Découvrez nos services de développement web dans votre ville
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(groupedByCity).map(([city, pages]) => (
            <motion.div
              key={city}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-navy-medium border border-navy-light rounded-xl p-6 hover:border-primary/50 transition-all"
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                {city}
              </h3>
              <ul className="space-y-2">
                {pages.map((page) => (
                  <li key={page.slug}>
                    <Link
                      to={`/services/${page.slug}`}
                      className="text-gray-300 hover:text-primary transition-colors flex items-center gap-2 group"
                    >
                      <ArrowRight className="w-4 h-4 text-primary/50 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      {page.service_name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Services = () => {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  };

  const services = [
    {
      icon: Sparkles,
      title: "Solutions IA Intelligentes",
      category: "Intelligence Artificielle",
      description: "Transformez votre présence en ligne avec l'intelligence artificielle",
      image: aiChatbot,
      color: "primary",
      features: [
        "Chatbots IA personnalisés",
        "Génération de contenu automatique",
        "Analyse prédictive des données",
        "Personnalisation client avancée",
        "SEO optimisé par IA",
        "Analytics intelligentes"
      ],
      stats: { number: "2x", label: "Plus de conversions" }
    },
    {
      icon: Globe,
      title: "Sites WordPress & WooCommerce",
      category: "Développement Web",
      description: "Des sites web professionnels et évolutifs pour votre entreprise",
      image: neuraliaProject,
      color: "blue-500",
      features: [
        "Design responsive sur mesure",
        "Optimisation SEO avancée",
        "Gestion e-commerce complète",
        "Extensions personnalisées",
        "Sécurité renforcée",
        "Performance maximale"
      ],
      stats: { number: "98%", label: "Performance PageSpeed" }
    },
    {
      icon: Calendar,
      title: "Systèmes de Réservation",
      category: "Solutions Métier",
      description: "Gérez vos réservations avec efficacité et intelligence",
      image: reservationSystem,
      color: "orange-500",
      features: [
        "Calendrier en temps réel",
        "Synchronisation multi-canaux",
        "Paiements sécurisés",
        "Gestion automatisée",
        "Channel Manager intégré",
        "Analytics & reporting"
      ],
      stats: { number: "24/7", label: "Disponibilité" }
    },
    {
      icon: Shield,
      title: "Maintenance & Support",
      category: "Services d'Accompagnement",
      description: "Nous assurons la pérennité et la sécurité de votre site",
      image: projectDashboard,
      color: "green-500",
      features: [
        "Mises à jour régulières",
        "Sauvegardes automatiques",
        "Surveillance 24/7",
        "Support prioritaire",
        "Optimisation continue",
        "Sécurité renforcée"
      ],
      stats: { number: "99.9%", label: "Uptime garanti" }
    }
  ];

  const processSteps = [
    {
      icon: Users,
      title: "Consultation & Analyse",
      description: "Nous écoutons vos besoins et analysons votre projet pour vous proposer la meilleure solution adaptée à vos objectifs."
    },
    {
      icon: Palette,
      title: "Design & Conception",
      description: "Notre équipe créative conçoit une interface unique qui reflète votre identité et engage vos utilisateurs."
    },
    {
      icon: Code,
      title: "Développement",
      description: "Nous développons votre solution avec les technologies les plus récentes pour garantir performance et évolutivité."
    },
    {
      icon: Rocket,
      title: "Lancement & Suivi",
      description: "Nous assurons un lancement optimal et un accompagnement continu pour maximiser votre succès."
    }
  ];

  return (
    <>
      <UniversalSEO
        title={pageSeo['/services'].title}
        description={pageSeo['/services'].description}
        keywords={pageSeo['/services'].keywords}
      />
      <StructuredData type="professionalService" />
      <StructuredData type="service" data={{
        serviceType: "Développement Web",
        name: "Création de sites web et applications",
        description: "Services professionnels de création de sites internet, développement WordPress, e-commerce WooCommerce, et solutions IA sur mesure."
      }} />
      <div className="min-h-screen bg-navy-dark">
        <Header />
        <Breadcrumb />
      
      <PageHero
        title={{ white: "Des Solutions", gradient: "Sur Mesure pour Votre Réussite" }}
        subtitle="Nous combinons expertise technique et créativité pour créer des expériences digitales qui transforment votre vision en succès concret"
        icon={<Zap className="w-16 h-16 text-primary" />}
      />

      {/* Services Grid */}
      <section className="py-20 bg-navy-dark">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.h2 
              variants={itemVariants}
              className="text-3xl md:text-5xl font-bold text-white mb-4"
            >
              Nos Services <span className="text-gradient">Experts</span>
            </motion.h2>
            <motion.p 
              variants={itemVariants}
              className="text-gray-400 text-lg max-w-2xl mx-auto"
            >
              Des solutions complètes et innovantes pour propulser votre business
            </motion.p>
          </motion.div>

          <motion.div 
            className="space-y-24"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                variants={itemVariants}
                whileHover={{ y: -8, scale: 1.01 }}
              >
                <Card className="overflow-hidden bg-navy-medium border-navy-light shadow-lg hover:shadow-2xl hover:shadow-primary/20 hover:border-primary/50 transition-all duration-500 group cursor-pointer">
                  <div className={`grid md:grid-cols-2 gap-0 ${
                    index % 2 === 0 ? '' : 'md:grid-flow-dense'
                  }`}>
                    {/* Image */}
                    <div className={`relative h-[350px] md:h-auto overflow-hidden ${
                      index % 2 === 0 ? '' : 'md:col-start-2'
                    }`}>
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/10 group-hover:to-primary/5 transition-all duration-500 z-10" />
                      <motion.img
                        src={service.image}
                        alt={`${service.title} - Service proposé par Agence HDS à Aix-en-Provence`}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.08 }}
                        transition={{ duration: 0.5 }}
                      />
                      
                      {/* Stats Overlay */}
                      <motion.div 
                        className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-md rounded-xl p-4 border border-primary/30 shadow-lg z-20"
                        whileHover={{ scale: 1.05, y: -4 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="text-3xl font-bold text-primary">
                          {service.stats.number}
                        </div>
                        <div className="text-sm text-gray-600">{service.stats.label}</div>
                      </motion.div>
                    </div>

                    {/* Content */}
                    <CardContent className={`p-8 md:p-12 flex flex-col justify-center bg-navy-medium relative overflow-hidden ${
                      index % 2 === 0 ? '' : 'md:col-start-1'
                    }`}>
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:to-transparent transition-all duration-500" />
                      
                      <motion.div
                        initial={{ opacity: 1 }}
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.3 }}
                        className="relative z-10"
                      >
                        <Badge className="mb-4 bg-primary/10 text-primary border border-primary/30 w-fit group-hover:bg-primary/20 group-hover:border-primary/50 transition-all duration-300">
                          <service.icon className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-300" />
                          {service.category}
                        </Badge>
                      </motion.div>
                      
                      <h3 className="text-3xl font-bold text-white mb-4 group-hover:text-primary transition-colors duration-300 relative z-10">
                        {service.title}
                      </h3>
                      <p className="text-gray-300 text-lg mb-6 relative z-10">
                        {service.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 relative z-10">
                        {service.features.map((feature, idx) => (
                          <motion.div 
                            key={idx} 
                            className="flex items-start gap-2"
                            initial={{ opacity: 1 }}
                            whileHover={{ x: 4 }}
                            transition={{ duration: 0.2 }}
                          >
                            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform duration-300" />
                            <span className="text-sm text-gray-300">{feature}</span>
                          </motion.div>
                        ))}
                      </div>

                      <Link to="/tarifs" className="relative z-10">
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                          <Button className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto shadow-lg hover:shadow-primary/50 transition-all duration-300">
                            Découvrir l'offre
                            <motion.div
                              animate={{ x: [0, 4, 0] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            >
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </motion.div>
                          </Button>
                        </motion.div>
                      </Link>
                    </CardContent>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.h2 
              variants={itemVariants}
              className="text-3xl md:text-5xl font-bold text-navy-dark mb-4"
            >
              Notre <span className="text-gradient">Processus</span>
            </motion.h2>
            <motion.p 
              variants={itemVariants}
              className="text-gray-600 text-lg max-w-2xl mx-auto"
            >
              Une méthodologie éprouvée pour garantir votre succès à chaque étape
            </motion.p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {processSteps.map((step, index) => (
              <motion.div
                key={step.title}
                variants={itemVariants}
              >
                <Card className="bg-white border-gray-200 h-full hover:border-primary/50 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                        <step.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div className="text-4xl font-bold text-primary/30">
                        0{index + 1}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-navy-dark mb-3">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Team Section with Image */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Card className="overflow-hidden bg-white border-gray-200 shadow-lg">
              <div className="grid md:grid-cols-2 gap-0">
                <motion.div 
                  className="relative h-[300px] md:h-auto overflow-hidden"
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <img
                    src={heroTeam}
                    alt="L'équipe Agence HDS - Experts en développement web, IA et e-commerce à Aix-en-Provence"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent" />
                </motion.div>

                <CardContent className="p-8 md:p-12 flex flex-col justify-center bg-white">
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                  >
                    <motion.div variants={itemVariants}>
                      <Badge className="mb-4 bg-primary/20 text-primary border border-primary/50 w-fit">
                        <Users className="w-4 h-4 mr-2" />
                        Notre Équipe
                      </Badge>
                    </motion.div>
                    
                    <motion.h2 
                      variants={itemVariants}
                      className="text-3xl md:text-4xl font-bold text-navy-dark mb-4"
                    >
                      Une équipe passionnée à votre service
                    </motion.h2>
                    
                    <motion.p 
                      variants={itemVariants}
                      className="text-gray-600 text-lg mb-6"
                    >
                      Notre équipe d'experts combine créativité, expertise technique et engagement 
                      pour transformer vos idées en réalité digitale. Nous ne sommes pas seulement 
                      des développeurs, nous sommes vos partenaires de réussite.
                    </motion.p>

                    <motion.div 
                      variants={itemVariants}
                      className="grid grid-cols-2 gap-6 mb-8"
                    >
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                      >
                        <div className="text-3xl font-bold text-primary mb-1">{getExperienceNumber()}</div>
                        <div className="text-sm text-gray-600">Années d'expérience</div>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                      >
                        <div className="text-3xl font-bold text-primary mb-1">200+</div>
                        <div className="text-sm text-gray-600">Projets réalisés</div>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                      >
                        <div className="text-3xl font-bold text-primary mb-1">98%</div>
                        <div className="text-sm text-gray-600">Clients satisfaits</div>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                      >
                        <div className="text-3xl font-bold text-primary mb-1">24/7</div>
                        <div className="text-sm text-gray-600">Support disponible</div>
                      </motion.div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
                      <Link to="/contact" title="Contactez-nous pour discuter de votre projet web">
                        <Button className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto">
                          Parlons de votre projet
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                      <Link to="/projets" title="Découvrez nos réalisations et projets web">
                        <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white w-full sm:w-auto">
                          Voir nos réalisations
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </motion.div>
                  </motion.div>
                </CardContent>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Local Services Section */}
      <LocalServicesSection />

        <Footer />
      </div>
    </>
  );
};

export default Services;
