import { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, MapPin, ArrowRight } from "lucide-react"
import { prisma } from "@/lib/prisma"

// Liste statique pour la génération (à remplacer par des données Prisma en prod)
const cities = [
  { slug: "aix-en-provence", name: "Aix-en-Provence", region: "PACA" },
  { slug: "marseille", name: "Marseille", region: "PACA" },
  { slug: "nice", name: "Nice", region: "PACA" },
  { slug: "toulon", name: "Toulon", region: "PACA" },
  { slug: "avignon", name: "Avignon", region: "PACA" },
  { slug: "montpellier", name: "Montpellier", region: "Occitanie" },
  { slug: "cannes", name: "Cannes", region: "PACA" },
  { slug: "antibes", name: "Antibes", region: "PACA" },
]

const services = [
  { slug: "creation-site-web", name: "Creation de Site Web", description: "Sites vitrines modernes et performants" },
  { slug: "e-commerce", name: "E-commerce", description: "Boutiques en ligne WooCommerce et sur mesure" },
  { slug: "seo", name: "SEO & Referencement", description: "Optimisation pour les moteurs de recherche" },
  { slug: "applications-ia", name: "Applications IA", description: "Solutions d'intelligence artificielle" },
  { slug: "wordpress", name: "WordPress", description: "Sites WordPress professionnels" },
]

interface Props {
  params: Promise<{
    ville: string
    service: string
  }>
}

export async function generateStaticParams() {
  const params = []
  for (const city of cities) {
    for (const service of services) {
      params.push({
        ville: city.slug,
        service: service.slug,
      })
    }
  }
  return params
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ville, service } = await params
  const city = cities.find((c) => c.slug === ville)
  const serviceData = services.find((s) => s.slug === service)

  if (!city || !serviceData) return {}

  const title = `${serviceData.name} a ${city.name} | Agence HDS`
  const description = `Agence HDS - Expert en ${serviceData.name.toLowerCase()} a ${city.name}. ${serviceData.description}. Devis gratuit et accompagnement personnalise.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  }
}

export default async function CityServicePage({ params }: Props) {
  const { ville, service } = await params
  const city = cities.find((c) => c.slug === ville)
  const serviceData = services.find((s) => s.slug === service)

  if (!city || !serviceData) {
    notFound()
  }

  const features = [
    `Expertise en ${serviceData.name.toLowerCase()} pour les entreprises de ${city.name}`,
    "Accompagnement personnalise de A a Z",
    "Technologies modernes et performantes",
    "Support technique reactif",
    "Maintenance et hebergement inclus",
    "Referencement local optimise",
  ]

  return (
    <div className="pt-32 pb-20">
      {/* Hero */}
      <section className="container mx-auto px-4 mb-16">
        <div className="max-w-4xl">
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="outline" className="text-primary border-primary">
              <MapPin className="w-3 h-3 mr-1" />
              {city.name}
            </Badge>
            <Badge variant="secondary">{city.region}</Badge>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
            {serviceData.name} a{" "}
            <span className="text-gradient">{city.name}</span>
          </h1>
          <p className="mt-6 text-xl text-gray-400 max-w-2xl">
            Votre expert en {serviceData.name.toLowerCase()} a {city.name} et ses environs. {serviceData.description} adaptes aux entreprises locales.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">
            <Link href="/contact">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Demander un devis gratuit
              </Button>
            </Link>
            <Link href="/tarifs">
              <Button size="lg" variant="outline">
                Voir nos tarifs
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 mb-16">
        <Card className="bg-navy-medium border-navy-light">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">
              Pourquoi choisir Agence HDS pour votre {serviceData.name.toLowerCase()} a {city.name} ?
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {features.map((feature) => (
                <div key={feature} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-gray-300">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 mb-16">
        <div className="prose prose-invert max-w-4xl">
          <h2>Expert en {serviceData.name} a {city.name}</h2>
          <p>
            L&apos;Agence HDS est votre partenaire de confiance pour tous vos projets de {serviceData.name.toLowerCase()} a {city.name} et dans toute la region {city.region}.
            Notre equipe d&apos;experts combine creativite et expertise technique pour creer des solutions digitales qui correspondent parfaitement a vos besoins.
          </p>

          <h3>Notre approche</h3>
          <p>
            Nous croyons que chaque entreprise de {city.name} merite une solution web sur mesure.
            C&apos;est pourquoi nous prenons le temps de comprendre votre activite, vos objectifs et votre marche local avant de proposer une strategie adaptee.
          </p>

          <h3>Services inclus</h3>
          <ul>
            <li>Analyse de vos besoins et de votre marche</li>
            <li>Conception et developpement sur mesure</li>
            <li>Optimisation pour le referencement local ({city.name})</li>
            <li>Formation a l&apos;utilisation de votre site</li>
            <li>Support technique et maintenance</li>
          </ul>
        </div>
      </section>

      {/* Other cities */}
      <section className="container mx-auto px-4">
        <h2 className="text-2xl font-bold text-white mb-6">
          Nos services dans d&apos;autres villes
        </h2>
        <div className="flex flex-wrap gap-3">
          {cities
            .filter((c) => c.slug !== ville)
            .slice(0, 6)
            .map((c) => (
              <Link key={c.slug} href={`/${c.slug}/${service}`}>
                <Badge
                  variant="outline"
                  className="cursor-pointer hover:border-primary hover:text-primary transition-colors py-2 px-4"
                >
                  {serviceData.name} a {c.name}
                  <ArrowRight className="w-3 h-3 ml-2" />
                </Badge>
              </Link>
            ))}
        </div>
      </section>
    </div>
  )
}
