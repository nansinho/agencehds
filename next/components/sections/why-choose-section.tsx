"use client"

import { motion } from "framer-motion"
import { Sparkles, Zap, Shield, Users } from "lucide-react"

const features = [
  {
    icon: Sparkles,
    title: "Intelligence Artificielle",
    description: "Nos sites integrent l'IA pour automatiser, personnaliser et optimiser votre presence digitale.",
  },
  {
    icon: Zap,
    title: "Performance Optimale",
    description: "Sites ultra-rapides avec les dernieres technologies pour une experience utilisateur optimale.",
  },
  {
    icon: Shield,
    title: "Securite Renforcee",
    description: "Protection maximale de vos donnees avec SSL, sauvegardes automatiques et monitoring 24/7.",
  },
  {
    icon: Users,
    title: "Support Dedied",
    description: "Une equipe d'experts a votre ecoute pour vous accompagner dans tous vos projets.",
  },
]

export function WhyChooseSection() {
  return (
    <section className="py-32 section-navy">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            POURQUOI NOUS CHOISIR
          </span>
          <h2 className="mt-4 text-4xl md:text-5xl font-extrabold text-white leading-tight">
            L&apos;Excellence <span className="text-gradient">Digitale</span>
          </h2>
          <p className="mt-6 text-gray-400 max-w-2xl mx-auto">
            Nous combinons expertise technique et creativite pour creer des solutions web qui depassent vos attentes.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="text-center group"
            >
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-navy-light flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                <feature.icon className="w-10 h-10 text-primary group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
