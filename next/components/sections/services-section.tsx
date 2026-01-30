"use client"

import { ArrowRight, Code, Palette, Layout, Image, Search, Bot, ShoppingCart } from "lucide-react"
import { Card } from "@/components/ui/card"
import { motion } from "framer-motion"
import Link from "next/link"

const services = [
  {
    icon: Code,
    title: "Sites Web avec IA",
    slug: "creation-site-web",
    description: "Creez des sites web intelligents propulses par l'IA avec des fonctionnalites avancees comme les chatbots, la personnalisation et l'automatisation.",
  },
  {
    icon: ShoppingCart,
    title: "E-commerce",
    slug: "e-commerce",
    description: "Boutiques en ligne performantes avec WooCommerce ou solutions sur mesure, paiement securise et gestion des stocks.",
  },
  {
    icon: Bot,
    title: "Applications IA",
    slug: "applications-ia",
    description: "Integration d'intelligence artificielle dans vos projets : chatbots, automatisation, analyse predictive.",
  },
  {
    icon: Layout,
    title: "Design UI/UX",
    slug: "design-ui-ux",
    description: "Concevez des experiences utilisateur intuitives et engageantes qui ravissent vos clients.",
  },
  {
    icon: Search,
    title: "SEO & Referencement",
    slug: "seo",
    description: "Optimisez votre presence en ligne pour un meilleur classement et touchez plus de clients potentiels.",
  },
]

export function ServicesSection() {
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
              Nous fournissons des solutions digitales completes adaptees aux besoins de votre entreprise, de la strategie a l&apos;execution.
            </p>
          </div>
        </div>

        {/* Services Grid */}
        <ul className="space-y-10 list-none">
          {services.map((service, index) => (
            <li key={index}>
              <Link href={`/services/${service.slug}`}>
                <motion.div
                  whileHover={{ x: 10 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card
                    className="bg-navy-medium border-navy-light hover:border-primary/50 transition-all duration-300 group cursor-pointer overflow-hidden"
                    role="article"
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
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
