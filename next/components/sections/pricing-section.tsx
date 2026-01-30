"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Sparkles } from "lucide-react"
import { motion } from "framer-motion"
import Link from "next/link"
import { formatPrice } from "@/lib/utils"

const offers = [
  {
    id: "vitrine_ia",
    name: "Site Vitrine IA",
    description: "Solution intelligente et evolutive",
    setupPrice: 990,
    monthlyPrice: 69,
    category: "IA",
    features: [
      "Design responsive sur-mesure",
      "SEO IA automatise",
      "Chatbot IA inclus",
      "Analytics IA",
      "Hebergement securise",
      "Support prioritaire",
    ],
    recommended: true,
  },
  {
    id: "ecommerce_ia",
    name: "E-commerce IA",
    description: "Boutique intelligente et evolutive",
    setupPrice: 1890,
    monthlyPrice: 99,
    category: "IA",
    features: [
      "Design e-commerce sur-mesure",
      "Recommandations IA",
      "Chatbot commerce IA",
      "Prediction de stock IA",
      "Personnalisation client",
      "Marketing automation",
    ],
  },
  {
    id: "wordpress_vitrine",
    name: "Site Vitrine WordPress",
    description: "Site professionnel classique",
    setupPrice: 990,
    monthlyPrice: 25,
    category: "WordPress",
    features: [
      "10 a 13 pages",
      "Design responsive premium",
      "Blog integre",
      "SEO optimise avance",
      "Formulaires de contact",
      "Support technique",
    ],
  },
]

export function PricingSection() {
  return (
    <section id="tarifs" className="py-32 section-navy">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            NOS TARIFS
          </span>
          <h2 className="mt-4 text-4xl md:text-5xl font-extrabold text-white leading-tight">
            Des <span className="text-gradient">Solutions</span> Adaptees a Vos Besoins
          </h2>
          <p className="mt-6 text-gray-400 max-w-2xl mx-auto">
            Choisissez la formule qui correspond a votre projet. Toutes nos offres incluent l&apos;hebergement et la maintenance.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {offers.map((offer, index) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card
                className={`relative bg-card border-border h-full flex flex-col ${
                  offer.recommended ? "border-primary ring-2 ring-primary/20" : ""
                }`}
              >
                {offer.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-white px-4 py-1">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Recommande
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <Badge variant="outline" className="w-fit mx-auto mb-4">
                    {offer.category}
                  </Badge>
                  <CardTitle className="text-2xl text-white">{offer.name}</CardTitle>
                  <CardDescription>{offer.description}</CardDescription>
                </CardHeader>

                <CardContent className="flex-1">
                  <div className="text-center mb-8">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold text-white">{formatPrice(offer.setupPrice)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">Installation</p>
                    <div className="mt-2 text-primary font-semibold">
                      + {formatPrice(offer.monthlyPrice)}/mois
                    </div>
                  </div>

                  <ul className="space-y-3">
                    {offer.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Link href="/contact" className="w-full">
                    <Button
                      className={`w-full ${
                        offer.recommended
                          ? "bg-primary hover:bg-primary/90"
                          : "bg-secondary hover:bg-secondary/80"
                      }`}
                    >
                      Demander un devis
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <p className="text-gray-400 mb-4">
            Besoin d&apos;une solution sur mesure ?
          </p>
          <Link href="/tarifs">
            <Button variant="outline" size="lg">
              Voir tous nos tarifs
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
