import { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Sparkles } from "lucide-react"
import { formatPrice } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Decouvrez nos tarifs pour la creation de sites web, e-commerce et applications. Solutions adaptees a tous les budgets avec hebergement et maintenance inclus.",
}

const offers = [
  {
    id: "wordpress_onepage",
    name: "One Page WordPress",
    description: "Site d'une page moderne et impactant",
    setupPrice: 390,
    monthlyPrice: 15,
    category: "WordPress",
    features: [
      "1 page responsive",
      "SEO basique",
      "Hebergement inclus",
      "SSL gratuit",
      "Support technique",
    ],
  },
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
    id: "wordpress_ecommerce",
    name: "E-commerce WordPress",
    description: "Boutique WooCommerce complete",
    setupPrice: 2100,
    monthlyPrice: 49,
    category: "WordPress",
    features: [
      "20-25 pages + 50 produits",
      "WooCommerce optimise",
      "Paiement securise multi-devises",
      "Gestion stocks avancee",
      "SEO e-commerce professionnel",
      "Integration livraison",
    ],
  },
  {
    id: "reservation_direct",
    name: "Site de Reservation",
    description: "Reservation en direct",
    setupPrice: 1490,
    monthlyPrice: 79,
    category: "Reservation",
    features: [
      "Calendrier en temps reel",
      "Gestion des disponibilites",
      "Paiement en ligne securise",
      "Confirmation automatique",
      "Interface mobile responsive",
      "Rappels SMS/Email",
    ],
  },
]

export default function TarifsPage() {
  return (
    <div className="pt-32 pb-20">
      {/* Hero */}
      <section className="container mx-auto px-4 mb-20 text-center">
        <span className="text-primary text-sm font-semibold uppercase tracking-wider">
          NOS TARIFS
        </span>
        <h1 className="mt-4 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
          Des <span className="text-gradient">Solutions</span> Pour Chaque Budget
        </h1>
        <p className="mt-6 text-xl text-gray-400 max-w-2xl mx-auto">
          Choisissez la formule qui correspond a votre projet. Toutes nos offres incluent l&apos;hebergement et la maintenance.
        </p>
      </section>

      {/* Pricing Grid */}
      <section className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {offers.map((offer) => (
            <Card
              key={offer.id}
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
          ))}
        </div>
      </section>

      {/* Additional Info */}
      <section className="container mx-auto px-4 mt-20">
        <div className="bg-navy-medium border border-navy-light rounded-2xl p-12">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Ce qui est inclus dans toutes nos offres
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Hebergement Securise</h3>
              <p className="text-gray-400 text-sm">Serveurs haute performance avec SSL et sauvegardes quotidiennes.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Maintenance Incluse</h3>
              <p className="text-gray-400 text-sm">Mises a jour de securite et support technique reactif.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Formation Offerte</h3>
              <p className="text-gray-400 text-sm">Documentation et formation pour gerer votre site en autonomie.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
