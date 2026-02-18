import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ExternalLink, Calendar, Tag, FolderOpen } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import { pageSeo } from "@/lib/seo-config";
import Breadcrumb from "@/components/Breadcrumb";
import PageHero from "@/components/PageHero";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const Projets = () => {
  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("order_index", { ascending: true })
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  const getCategoryLabel = (category: string) => {
    const categories: Record<string, string> = {
      "web-application": "Application Web",
      "website": "Site Vitrine",
      "e-commerce": "E-commerce",
      "mobile": "Application Mobile",
      "ai": "Intelligence Artificielle",
      "other": "Autre",
    };
    return categories[category] || category;
  };

  const getStatusBadge = (status: string) => {
    const statuses: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      "completed": { label: "Terminé", variant: "default" },
      "in-progress": { label: "En cours", variant: "secondary" },
      "maintenance": { label: "Maintenance", variant: "outline" },
    };
    return statuses[status] || { label: status, variant: "outline" };
  };

  return (
    <div className="min-h-screen bg-navy-dark">
      <UniversalSEO
        title={pageSeo['/projets'].title}
        description={pageSeo['/projets'].description}
        keywords={pageSeo['/projets'].keywords}
      />
      <StructuredData type="organization" />
      <Header />
      <Breadcrumb />

      <PageHero
        title={{ gradient: "Nos Projets" }}
        subtitle="Découvrez les solutions digitales que nous avons créées pour nos clients"
        icon={<FolderOpen className="w-16 h-16 text-primary" />}
      />

      {/* Projects Grid */}
      <section className="py-20 bg-navy-dark">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="overflow-hidden animate-pulse bg-navy-medium border-navy-light">
                  <div className="h-64 bg-navy-light" />
                  <CardContent className="p-6">
                    <div className="h-4 bg-navy-light rounded mb-4" />
                    <div className="h-3 bg-navy-light rounded mb-2" />
                    <div className="h-3 bg-navy-light rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : projects && projects.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((project, index) => (
                <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                  <Link to={`/projet/${project.slug}`}>
                    <motion.div
                      whileHover={{ y: -8 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="overflow-hidden border-2 border-navy-light bg-navy-medium hover:border-primary/50 transition-all duration-500 group h-full">
                        <div className="relative h-72 overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-navy-dark/90 z-10" />
                          <img
                            src={project.featured_image}
                            alt={`${project.title} - Projet web réalisé par Agence HDS`}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            loading="lazy"
                          />
                          {project.featured && (
                            <div className="absolute top-4 right-4 z-20">
                              <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="w-3 h-3 rounded-full bg-primary shadow-lg shadow-primary/50"
                              />
                            </div>
                          )}
                        </div>
                        
                        <CardContent className="p-6 space-y-4">
                          <div className="flex items-center gap-3 text-xs text-gray-400">
                            <span className="flex items-center gap-1.5">
                              <Tag className="w-3.5 h-3.5" />
                              {getCategoryLabel(project.category)}
                            </span>
                            {project.end_date && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {new Date(project.end_date).toLocaleDateString('fr-FR', { year: 'numeric' })}
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="text-2xl font-bold text-white group-hover:text-primary transition-colors duration-300">
                            {project.title}
                          </h3>
                          
                          {project.client_name && (
                            <p className="text-sm text-gray-400 font-medium">
                              Client: {project.client_name}
                            </p>
                          )}

                          <p className="text-gray-300 leading-relaxed line-clamp-3 min-h-[4.5rem]">
                            {project.short_description || project.description}
                          </p>

                          {project.technologies && Array.isArray(project.technologies) && project.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2">
                              {project.technologies.slice(0, 3).map((tech: string, idx: number) => (
                                <Badge key={idx} variant="secondary" className="text-xs bg-navy-light border-primary/20 text-gray-300">
                                  {tech}
                                </Badge>
                              ))}
                              {project.technologies.length > 3 && (
                                <Badge variant="secondary" className="text-xs bg-navy-light border-primary/20 text-gray-300">
                                  +{project.technologies.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}

                          <motion.div
                            className="flex items-center justify-end pt-4 text-sm text-primary font-semibold"
                            whileHover={{ x: 5 }}
                          >
                            Découvrir le projet
                            <ExternalLink className="w-4 h-4 ml-2" />
                          </motion.div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="bg-navy-medium border-navy-light">
                <CardContent className="p-20 text-center">
                  <FolderOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">Aucun projet pour le moment</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Projets;
