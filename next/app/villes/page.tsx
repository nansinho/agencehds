import { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Villes Couvertes",
  description: "Agence HDS intervient dans toute la region PACA : Aix-en-Provence, Marseille, Nice, Toulon, Avignon et plus encore. Creation de sites web locaux.",
}

const regions = [
  {
    name: "Provence-Alpes-Cote d'Azur",
    cities: [
      { slug: "aix-en-provence", name: "Aix-en-Provence", featured: true },
      { slug: "marseille", name: "Marseille", featured: true },
      { slug: "nice", name: "Nice", featured: true },
      { slug: "toulon", name: "Toulon", featured: true },
      { slug: "cannes", name: "Cannes", featured: false },
      { slug: "antibes", name: "Antibes", featured: false },
      { slug: "frejus", name: "Frejus", featured: false },
      { slug: "hyeres", name: "Hyeres", featured: false },
      { slug: "gap", name: "Gap", featured: false },
      { slug: "arles", name: "Arles", featured: false },
    ],
  },
  {
    name: "Occitanie",
    cities: [
      { slug: "montpellier", name: "Montpellier", featured: true },
      { slug: "nimes", name: "Nimes", featured: true },
      { slug: "perpignan", name: "Perpignan", featured: false },
      { slug: "beziers", name: "Beziers", featured: false },
      { slug: "narbonne", name: "Narbonne", featured: false },
    ],
  },
  {
    name: "Auvergne-Rhone-Alpes",
    cities: [
      { slug: "avignon", name: "Avignon", featured: true },
      { slug: "lyon", name: "Lyon", featured: true },
      { slug: "grenoble", name: "Grenoble", featured: false },
      { slug: "valence", name: "Valence", featured: false },
    ],
  },
]

const mainServices = [
  { slug: "creation-site-web", name: "Creation de site web" },
  { slug: "e-commerce", name: "E-commerce" },
  { slug: "seo", name: "SEO" },
]

export default function VillesPage() {
  return (
    <div className="pt-32 pb-20">
      {/* Hero */}
      <section className="container mx-auto px-4 mb-16">
        <div className="max-w-4xl">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            ZONE D&apos;INTERVENTION
          </span>
          <h1 className="mt-4 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
            Nos <span className="text-gradient">Villes</span> Couvertes
          </h1>
          <p className="mt-6 text-xl text-gray-400 max-w-2xl">
            Basee a Aix-en-Provence, l&apos;Agence HDS intervient dans toute la region sud de la France et au-dela pour vos projets web.
          </p>
        </div>
      </section>

      {/* Regions */}
      <section className="container mx-auto px-4">
        <div className="space-y-16">
          {regions.map((region) => (
            <div key={region.name}>
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <MapPin className="w-6 h-6 text-primary" />
                {region.name}
              </h2>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {region.cities.map((city) => (
                  <Card
                    key={city.slug}
                    className={`bg-card border-border hover:border-primary/50 transition-all duration-300 ${
                      city.featured ? "ring-1 ring-primary/20" : ""
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-white">{city.name}</h3>
                        {city.featured && (
                          <Badge variant="secondary" className="text-xs">
                            Populaire
                          </Badge>
                        )}
                      </div>
                      <div className="space-y-2">
                        {mainServices.map((service) => (
                          <Link
                            key={service.slug}
                            href={`/${city.slug}/${service.slug}`}
                            className="flex items-center justify-between text-sm text-muted-foreground hover:text-primary transition-colors group"
                          >
                            <span>{service.name}</span>
                            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Info */}
      <section className="container mx-auto px-4 mt-20">
        <Card className="bg-navy-medium border-navy-light">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              Intervention dans toute la France
            </h2>
            <p className="text-gray-400 mb-6">
              Bien que nous soyons bases a Aix-en-Provence, nous travaillons avec des clients dans toute la France et a l&apos;international.
              Nos outils de communication modernes nous permettent de collaborer efficacement a distance, tout en maintenant un service de proximite.
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-semibold text-white mb-2">Visioconference</h3>
                <p className="text-sm text-gray-400">Reunions en video pour un suivi personnalise</p>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">Outils collaboratifs</h3>
                <p className="text-sm text-gray-400">Partage de documents et suivi en temps reel</p>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">Support reactif</h3>
                <p className="text-sm text-gray-400">Reponse sous 24h par email ou telephone</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
