import { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExternalLink, ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Projets",
  description: "Decouvrez nos realisations : sites vitrines, e-commerces, applications web. Portfolio de projets realises par l'Agence HDS.",
}

// Exemple de projets statiques (à remplacer par des données Prisma)
const projects = [
  {
    slug: "restaurant-la-table-aixoise",
    title: "La Table Aixoise",
    client: "Restaurant gastronomique",
    description: "Site vitrine elegant avec systeme de reservation en ligne pour un restaurant gastronomique d'Aix-en-Provence.",
    technologies: ["Next.js", "Tailwind CSS", "Prisma"],
    category: "Site Vitrine",
    url: "#",
  },
  {
    slug: "boutique-provence-naturelle",
    title: "Provence Naturelle",
    client: "Cosmetiques bio",
    description: "Boutique e-commerce complete avec gestion des stocks, paiement securise et integration transporteur.",
    technologies: ["WooCommerce", "WordPress", "Stripe"],
    category: "E-commerce",
    url: "#",
  },
  {
    slug: "cabinet-medical-dr-martin",
    title: "Cabinet Dr. Martin",
    client: "Medecin generaliste",
    description: "Site professionnel avec prise de rendez-vous en ligne et espace patient securise.",
    technologies: ["React", "Node.js", "PostgreSQL"],
    category: "Site Medical",
    url: "#",
  },
  {
    slug: "agence-immobiliere-sud-immo",
    title: "Sud Immo",
    client: "Agence immobiliere",
    description: "Plateforme immobiliere avec recherche avancee, alertes email et estimation en ligne.",
    technologies: ["Next.js", "Supabase", "Mapbox"],
    category: "Application Web",
    url: "#",
  },
  {
    slug: "hotel-les-terrasses",
    title: "Les Terrasses",
    client: "Hotel 4 etoiles",
    description: "Site de reservation avec channel manager integre et visite virtuelle 360 degres.",
    technologies: ["WordPress", "Booking Engine", "API Channel Manager"],
    category: "Hotellerie",
    url: "#",
  },
  {
    slug: "startup-tech-innovate",
    title: "Tech Innovate",
    client: "Startup SaaS",
    description: "Landing page moderne avec animations, formulaire de capture et integration CRM.",
    technologies: ["React", "Framer Motion", "HubSpot"],
    category: "Landing Page",
    url: "#",
  },
]

export default function ProjetsPage() {
  return (
    <div className="pt-32 pb-20">
      {/* Hero */}
      <section className="container mx-auto px-4 mb-16">
        <div className="max-w-4xl">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            PORTFOLIO
          </span>
          <h1 className="mt-4 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
            Nos <span className="text-gradient">Realisations</span>
          </h1>
          <p className="mt-6 text-xl text-gray-400 max-w-2xl">
            Decouvrez une selection de projets realises pour nos clients. Chaque projet est unique et concu sur mesure.
          </p>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <Card key={project.slug} className="bg-card border-border hover:border-primary/50 transition-all duration-300 group flex flex-col">
              {/* Placeholder image */}
              <div className="aspect-video bg-navy-medium rounded-t-lg flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-navy-dark flex items-center justify-center">
                  <span className="text-4xl font-bold text-primary/30">
                    {project.title.charAt(0)}
                  </span>
                </div>
              </div>

              <CardHeader className="pb-2">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary">{project.category}</Badge>
                  {project.url && project.url !== "#" && (
                    <a href={project.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-primary" />
                    </a>
                  )}
                </div>
                <h2 className="text-xl font-bold text-white group-hover:text-primary transition-colors">
                  {project.title}
                </h2>
                <p className="text-sm text-muted-foreground">{project.client}</p>
              </CardHeader>

              <CardContent className="flex-1">
                <p className="text-gray-400 text-sm">{project.description}</p>
              </CardContent>

              <CardFooter className="flex flex-wrap gap-2 pt-4 border-t border-border">
                {project.technologies.map((tech) => (
                  <Badge key={tech} variant="outline" className="text-xs">
                    {tech}
                  </Badge>
                ))}
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 mt-20">
        <div className="bg-navy-medium border border-navy-light rounded-2xl p-12 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            Votre projet merite d&apos;etre ici
          </h2>
          <p className="text-gray-400 mb-6 max-w-xl mx-auto">
            Vous avez un projet en tete ? Discutons-en et creons ensemble votre prochaine reussite digitale.
          </p>
          <Link href="/contact">
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              Demarrer votre projet
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
