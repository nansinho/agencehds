import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, ExternalLink, Github, Calendar, Tag, CheckCircle, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import Breadcrumb from "@/components/Breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TechnologyBadges } from "@/components/admin/TechnologyBadges";
import AnimatedParticles from "@/components/AnimatedParticles";

const ProjetDetail = () => {
  const { slug } = useParams();

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-navy-dark">
        <Header />
        <div className="container mx-auto px-4 py-20">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-navy-medium rounded w-1/3" />
            <div className="h-96 bg-navy-medium rounded" />
            <div className="space-y-4">
              <div className="h-4 bg-navy-medium rounded w-full" />
              <div className="h-4 bg-navy-medium rounded w-2/3" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-navy-dark">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold text-white mb-4">Projet non trouvé</h1>
          <p className="text-gray-400 mb-8">Le projet que vous recherchez n'existe pas.</p>
          <Link to="/projets">
            <Button variant="outline" className="border-primary text-primary">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour aux projets
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const galleryImages = Array.isArray(project.gallery_images) ? project.gallery_images : [];
  const technologies = Array.isArray(project.technologies) ? project.technologies : [];

  return (
    <div className="min-h-screen bg-navy-dark">
      <UniversalSEO 
        title={`${project.title} | Portfolio Agence HDS`}
        description={project.short_description || project.description || ''}
        image={project.featured_image || undefined}
      />
      <Header />
      <Breadcrumb />

      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 bg-navy-dark z-0"></div>
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-primary/20 z-0"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        ></motion.div>
        
        <AnimatedParticles />

        <div className="container mx-auto px-4 z-10 py-16">
          <Link to="/projets" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" />
            Retour aux projets
          </Link>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-4xl"
          >
            <motion.div variants={itemVariants}>
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <Badge variant="default" className="bg-primary/20 text-primary border border-primary/50 backdrop-blur-sm">
                  <Tag className="w-3 h-3 mr-1" />
                  {getCategoryLabel(project.category)}
                </Badge>
                {project.featured && (
                  <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/30 backdrop-blur-sm">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Projet vedette
                  </Badge>
                )}
              </div>
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl font-extrabold text-white mb-6">
              {project.title}
            </motion.h1>

            {project.client_name && (
              <motion.p variants={itemVariants} className="text-xl text-gray-300 mb-4">
                Client: {project.client_name}
              </motion.p>
            )}

            <motion.p variants={itemVariants} className="text-lg text-gray-300 max-w-3xl mb-8">
              {project.short_description}
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
              {project.project_url && (
                <a href={project.project_url} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white gap-2 shadow-lg hover:shadow-primary/50">
                    <ExternalLink className="w-5 h-5" />
                    Voir le site
                  </Button>
                </a>
              )}
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" variant="outline" className="gap-2 border-primary text-primary hover:bg-primary hover:text-white">
                    <Github className="w-5 h-5" />
                    Code source
                  </Button>
                </a>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Featured Image */}
      <section className="py-12 bg-navy-dark">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="overflow-hidden shadow-2xl border-navy-light bg-navy-medium hover:shadow-primary/20 transition-all duration-500">
              <img
                src={project.featured_image}
                alt={`${project.title} - Projet réalisé par Agence HDS`}
                className="w-full h-auto"
                loading="lazy"
              />
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Project Details */}
      <section className="py-20 bg-navy-dark">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.div variants={itemVariants}>
                  <h2 className="text-3xl font-bold text-white mb-6">À propos du projet</h2>
                  <div className="prose prose-lg prose-invert max-w-none text-gray-300 leading-relaxed whitespace-pre-line">
                    {project.description}
                  </div>
                </motion.div>

                {galleryImages.length > 0 && (
                  <motion.div variants={itemVariants} className="mt-12">
                    <h2 className="text-3xl font-bold text-white mb-6">Galerie</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                      {galleryImages.map((image: string, idx: number) => (
                        <Card key={idx} className="overflow-hidden shadow-lg border-navy-light bg-navy-medium hover:shadow-primary/20 transition-all duration-300">
                          <img
                            src={image}
                            alt={`${project.title} - Galerie image ${idx + 1} - Agence HDS`}
                            className="w-full h-auto"
                            loading="lazy"
                          />
                        </Card>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="sticky top-24 space-y-6"
              >
                {/* Project Info */}
                <motion.div variants={itemVariants}>
                  <Card className="border-navy-light bg-navy-medium shadow-lg hover:shadow-primary/20 transition-all duration-300">
                    <CardContent className="p-6">
                      <h3 className="text-lg font-bold text-white mb-4">Informations</h3>
                      
                      {(project.start_date || project.end_date) && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2 text-gray-400 mb-2">
                            <Calendar className="w-4 h-4" />
                            <span className="font-semibold">Période</span>
                          </div>
                          <p className="text-gray-300">
                            {project.start_date && new Date(project.start_date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                            {project.start_date && project.end_date && " - "}
                            {project.end_date && new Date(project.end_date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                      )}

                      <div className="mb-4">
                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                          <Tag className="w-4 h-4" />
                          <span className="font-semibold">Catégorie</span>
                        </div>
                        <p className="text-gray-300">{getCategoryLabel(project.category)}</p>
                      </div>

                      <div className="mb-4">
                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                          <CheckCircle className="w-4 h-4" />
                          <span className="font-semibold">Statut</span>
                        </div>
                        <Badge variant="default" className="bg-primary/20 text-primary border border-primary/30">
                          {project.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Technologies */}
                {technologies.length > 0 && (
                  <motion.div variants={itemVariants}>
                    <Card className="border-navy-light bg-navy-medium shadow-lg hover:shadow-primary/20 transition-all duration-300">
                      <CardContent className="p-6">
                        <h3 className="text-lg font-bold text-white mb-4">Technologies</h3>
                        <TechnologyBadges technologies={technologies as string[]} />
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-navy-medium/50 to-navy-medium relative overflow-hidden">
        <div className="absolute inset-0">
          <AnimatedParticles />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Prêt à Lancer <span className="text-gradient">Votre Projet</span> ?
            </h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Contactez-nous pour discuter de votre projet et découvrir comment nous pouvons vous aider
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/contact" title="Contactez-nous pour démarrer votre projet web">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/50">
                  Commencer un projet
                </Button>
              </Link>
              <Link to="/services" title="Découvrez tous nos services de développement web">
                <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                  Voir nos services
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ProjetDetail;
