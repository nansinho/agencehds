import { motion } from "framer-motion";
import { Search, Palette, Code, Rocket, HeadphonesIcon, CheckCircle } from "lucide-react";

const ProcessSection = () => {
  const steps = [
    {
      icon: Search,
      number: "01",
      title: "Découverte & Audit",
      description: "Nous analysons vos besoins, votre marché et vos concurrents pour définir une stratégie sur mesure.",
      details: ["Rendez-vous gratuit", "Analyse de l'existant", "Benchmark concurrentiel"],
    },
    {
      icon: Palette,
      number: "02",
      title: "Conception & Design",
      description: "Création des maquettes et de l'architecture de votre site pour une expérience utilisateur optimale.",
      details: ["Wireframes", "Maquettes HD", "Validation design"],
    },
    {
      icon: Code,
      number: "03",
      title: "Développement",
      description: "Codage propre et performant avec les technologies les plus adaptées à votre projet.",
      details: ["Code optimisé", "Tests qualité", "Responsive design"],
    },
    {
      icon: CheckCircle,
      number: "04",
      title: "Recette & Formation",
      description: "Tests approfondis et formation complète pour une prise en main autonome de votre site.",
      details: ["Tests utilisateurs", "Corrections", "Documentation"],
    },
    {
      icon: Rocket,
      number: "05",
      title: "Lancement",
      description: "Mise en ligne de votre site avec configuration SEO et outils analytics.",
      details: ["Mise en production", "SEO initial", "Analytics"],
    },
    {
      icon: HeadphonesIcon,
      number: "06",
      title: "Support Continu",
      description: "Accompagnement sur la durée avec maintenance, évolutions et conseils personnalisés.",
      details: ["Maintenance", "Évolutions", "Support réactif"],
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
            Notre Méthodologie
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Un Processus <span className="text-gradient">Éprouvé</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Une approche structurée en 6 étapes pour garantir le succès de votre projet
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative group"
            >
              <div className="bg-card border border-border rounded-2xl p-8 h-full hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5">
                {/* Step number */}
                <div className="absolute -top-4 -left-2 bg-primary text-primary-foreground text-sm font-bold px-3 py-1 rounded-full">
                  {step.number}
                </div>

                {/* Icon */}
                <div className="bg-primary/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <step.icon className="h-8 w-8 text-primary" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
                <p className="text-muted-foreground mb-5 leading-relaxed">{step.description}</p>

                {/* Details */}
                <ul className="space-y-2">
                  {step.details.map((detail, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
