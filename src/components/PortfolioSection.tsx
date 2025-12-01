import { Card } from "@/components/ui/card";
import projectMobile from "@/assets/project-mobile.jpg";
import projectDashboard from "@/assets/project-dashboard.jpg";
import projectLanding from "@/assets/project-landing.jpg";
import { motion } from "framer-motion";

const PortfolioSection = () => {
  const projects = [
    {
      title: "Application Mobile Finance",
      category: "Développement Mobile",
      image: projectMobile,
      description: "Une application élégante de gestion financière avec une interface intuitive et des fonctionnalités puissantes.",
    },
    {
      title: "Tableau de Bord E-Learning",
      category: "Développement Web",
      image: projectDashboard,
      description: "Plateforme d'apprentissage interactive avec gestion complète des cours.",
    },
    {
      title: "Page d'Atterrissage",
      category: "Web Design",
      image: projectLanding,
      description: "Page d'atterrissage moderne et axée sur la conversion pour l'immobilier.",
    },
  ];

  return (
    <section id="portfolio" className="py-32 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-20">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            NOTRE PORTFOLIO
          </span>
          <div className="mt-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <h2 className="text-4xl md:text-5xl font-extrabold text-navy-dark max-w-xl leading-tight">
              Découvrez Nos <span className="text-gradient font-extrabold">Projets Sélectionnés</span>
            </h2>
            <p className="text-gray-600 max-w-lg">
              Explorez nos travaux récents et voyez comment nous avons aidé les entreprises à atteindre leurs objectifs digitaux.
            </p>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.div key={index} whileHover={{ y: -8 }} transition={{ duration: 0.4 }}>
              <Card className="overflow-hidden border-0 bg-card/50 backdrop-blur-sm hover:bg-card transition-all duration-500 group cursor-pointer h-full">
                <div className="relative h-72 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/80 z-10" />
                  <motion.img 
                    src={project.image} 
                    alt={project.title}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.7 }}
                  />
                </div>
                <div className="p-8 space-y-3">
                  <span className="text-primary text-xs font-medium uppercase tracking-wider">
                    {project.category}
                  </span>
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                    {project.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{project.description}</p>
                  <div className="flex items-center justify-end pt-2 text-sm text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Voir le projet
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PortfolioSection;
