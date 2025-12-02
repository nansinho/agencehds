import { Bot, Sparkles, Brain, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import aiChatbot from "@/assets/ai-chatbot.webp";
import aiPersonalization from "@/assets/ai-personalization.webp";
import aiContent from "@/assets/ai-content.webp";

const AIFeaturesSection = () => {
  const features = [
    {
      icon: Bot,
      title: "Chatbots Intelligents",
      description: "Des assistants virtuels conversationnels qui comprennent le contexte et s'adaptent aux besoins de vos clients en temps réel.",
      image: aiChatbot,
      stats: ["Disponible 24/7", "Réponses instantanées", "Support multilingue"],
      color: "from-blue-500/20 to-primary/20",
    },
    {
      icon: Sparkles,
      title: "Personnalisation Dynamique",
      description: "L'IA analyse le comportement des utilisateurs pour offrir une expérience unique et personnalisée à chaque visiteur.",
      image: aiPersonalization,
      stats: ["Recommandations", "Contenu adapté", "UX optimisée"],
      color: "from-purple-500/20 to-primary/20",
    },
    {
      icon: Brain,
      title: "Génération de Contenu",
      description: "Créez automatiquement du contenu de qualité : textes, images, descriptions produits et bien plus encore.",
      image: aiContent,
      stats: ["Textes optimisés", "Images générées", "SEO automatique"],
      color: "from-primary/20 to-cyan-500/20",
    },
  ];

  return (
    <section className="py-32 section-dark overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            INTELLIGENCE ARTIFICIELLE
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mt-4 leading-tight max-w-3xl mx-auto">
            Propulsez Votre Site avec l'<span className="text-gradient font-extrabold">Intelligence Artificielle</span>
          </h2>
          <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
            Intégrez des fonctionnalités IA avancées pour transformer l'expérience de vos utilisateurs et automatiser votre croissance
          </p>
        </div>

        {/* Features Grid */}
        <div className="space-y-8">
          {features.map((feature, index) => (
            <Link key={index} to="/services">
              <motion.div
                initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className={`bg-navy-medium border-navy-light hover:border-primary/50 transition-all duration-500 overflow-hidden group cursor-pointer`}>
                <div className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-0`}>
                  {/* Image Side */}
                  <div className="lg:w-1/2 relative overflow-hidden">
                    <motion.div
                      className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-50`}
                      whileHover={{ opacity: 0.7 }}
                      transition={{ duration: 0.3 }}
                    />
                    <motion.img
                      src={feature.image}
                      alt={feature.title}
                      className="w-full h-80 lg:h-full object-cover"
                      loading="lazy"
                      decoding="async"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.5 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 to-transparent" />
                  </div>

                  {/* Content Side */}
                  <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center space-y-6 relative">
                    {/* Icon */}
                    <motion.div
                      className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center"
                      whileHover={{ scale: 1.1, rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      <feature.icon className="text-primary" size={32} />
                    </motion.div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="text-3xl font-extrabold text-white mb-4 leading-tight">
                        {feature.title}
                      </h3>
                      <p className="text-gray-400 text-lg leading-relaxed">
                        {feature.description}
                      </p>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4">
                      {feature.stats.map((stat, statIndex) => (
                        <motion.div
                          key={statIndex}
                          className="text-center p-3 rounded-lg bg-navy-light/50 border border-navy-light"
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.3 + statIndex * 0.1 }}
                        >
                          <div className="text-sm text-primary font-semibold">
                            {stat}
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* CTA */}
                    <motion.div
                      className="flex items-center gap-2 text-primary font-semibold group-hover:gap-4 transition-all"
                      whileHover={{ x: 5 }}
                    >
                      <span>En savoir plus</span>
                      <ArrowRight size={20} />
                    </motion.div>

                    {/* Animated Background Element */}
                    <motion.div
                      className={`absolute -right-20 -bottom-20 w-64 h-64 rounded-full bg-gradient-to-br ${feature.color} blur-3xl opacity-20`}
                      animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                      }}
                      transition={{
                        duration: 8,
                        repeat: Infinity,
                        repeatType: "reverse",
                      }}
                    />
                  </div>
                </div>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          className="mt-20 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-primary/10 border border-primary/20 text-primary">
            <Sparkles size={20} />
            <span className="font-semibold">Découvrez comment l'IA peut transformer votre business</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AIFeaturesSection;
