import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

const PortfolioSection = () => {
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["featured-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("featured", true)
        .order("order_index", { ascending: true })
        .limit(3);
      
      if (error) throw error;
      return data || [];
    },
  });

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      "web-app": "Développement Web",
      "mobile": "Développement Mobile",
      "ecommerce": "E-commerce",
      "saas": "SaaS",
      "landing": "Web Design",
      "blog": "Blog",
      "other": "Autre",
    };
    return labels[category] || category;
  };

  return (
    <section id="portfolio" className="py-32 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-20">
          <span className="text-navy-dark text-sm font-bold uppercase tracking-wider bg-primary/10 px-3 py-1 rounded-md">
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
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted h-72 rounded-t-lg" />
                <div className="p-8 space-y-3 bg-card/50 rounded-b-lg">
                  <div className="h-4 bg-muted rounded w-1/3" />
                  <div className="h-6 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-full" />
                </div>
              </div>
            ))
          ) : projects.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-600">
              Aucun projet en avant pour le moment
            </div>
          ) : (
            projects.map((project) => (
              <motion.div key={project.id} whileHover={{ y: -8 }} transition={{ duration: 0.4 }}>
                <Link to={`/projet/${project.slug}`}>
                  <Card className="overflow-hidden border-0 bg-card/50 backdrop-blur-sm hover:bg-card transition-all duration-500 group cursor-pointer h-full">
                    <div className="relative h-72 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/80 z-10" />
                      <motion.img
                        src={project.featured_image}
                        alt={`${project.title} - Réalisation Agence HDS`}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.7 }}
                      />
                    </div>
                    <div className="p-8 space-y-3">
                      <span className="text-navy-dark text-xs font-bold uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">
                        {getCategoryLabel(project.category)}
                      </span>
                      <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                        {project.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">{project.short_description || project.description}</p>
                      <div className="flex items-center justify-end pt-2 text-sm text-navy-dark font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        Voir le projet
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default PortfolioSection;
