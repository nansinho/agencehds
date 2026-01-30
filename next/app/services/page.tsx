import { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Code, ShoppingCart, Bot, Layout, Search, Palette, ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Nos Services",
  description: "Decouvrez nos services de creation de sites web, e-commerce, applications IA, design UI/UX et SEO. Solutions digitales sur mesure pour votre entreprise.",
}

const services = [
  {
    icon: Code,
    title: "Creation de Sites Web",
    slug: "creation-site-web",
    description: "Sites vitrines modernes et performants propulses par l'IA. Design responsive, SEO optimise et chatbot intelligent inclus.",
    features: ["Design sur-mesure", "SEO IA automatise", "Chatbot inclus", "Analytics avances"],
  },
  {
    icon: ShoppingCart,
    title: "E-commerce",
    slug: "e-commerce",
    description: "Boutiques en ligne completes avec WooCommerce ou solutions sur mesure. Paiement securise, gestion des stocks et marketing automation.",
    features: ["Paiement securise", "Gestion stocks IA", "Recommandations produits", "Multi-devises"],
  },
  {
    icon: Bot,
    title: "Applications IA",
    slug: "applications-ia",
    description: "Integration d'intelligence artificielle dans vos projets : chatbots, automatisation, analyse predictive et personnalisation.",
    features: ["Chatbots intelligents", "Automatisation", "Analyse predictive", "Personnalisation"],
  },
  {
    icon: Layout,
    title: "Design UI/UX",
    slug: "design-ui-ux",
    description: "Conception d'interfaces utilisateur intuitives et engageantes. Maquettes, prototypes et tests utilisateurs.",
    features: ["Maquettes Figma", "Prototypes interactifs", "Tests utilisateurs", "Design system"],
  },
  {
    icon: Search,
    title: "SEO & Referencement",
    slug: "seo",
    description: "Optimisez votre visibilite sur Google avec notre expertise SEO. Audit, strategie et suivi des performances.",
    features: ["Audit SEO complet", "Strategie de contenu", "Optimisation technique", "Suivi positions"],
  },
  {
    icon: Palette,
    title: "Branding & Identite",
    slug: "branding",
    description: "Creation d'identites visuelles fortes et coherentes. Logo, charte graphique et supports de communication.",
    features: ["Creation de logo", "Charte graphique", "Supports print", "Guidelines"],
  },
]

export default function ServicesPage() {
  return (
    <div className="pt-32 pb-20">
      {/* Hero */}
      <section className="container mx-auto px-4 mb-20">
        <div className="max-w-4xl">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            NOS SERVICES
          </span>
          <h1 className="mt-4 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
            Solutions Digitales <span className="text-gradient">Sur Mesure</span>
          </h1>
          <p className="mt-6 text-xl text-gray-400 max-w-2xl">
            De la conception a la mise en ligne, nous vous accompagnons dans tous vos projets web avec des solutions adaptees a vos besoins.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <Card key={service.slug} className="bg-card border-border hover:border-primary/50 transition-all duration-300 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
                  <service.icon className="w-7 h-7 text-primary group-hover:text-white transition-colors" />
                </div>
                <CardTitle className="text-xl text-white">{service.title}</CardTitle>
                <CardDescription className="text-gray-400">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {service.features.map((feature) => (
                    <li key={feature} className="text-sm text-gray-400 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href={`/services/${service.slug}`}>
                  <Button variant="ghost" className="w-full group-hover:bg-primary/10">
                    En savoir plus
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 mt-20">
        <div className="bg-navy-medium border border-navy-light rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Un projet en tete ?
          </h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto">
            Discutons de votre projet et trouvons ensemble la solution adaptee a vos besoins et votre budget.
          </p>
          <Link href="/contact">
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              Demander un devis gratuit
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
