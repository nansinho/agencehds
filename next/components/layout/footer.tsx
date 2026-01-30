import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Facebook, Twitter, Instagram, Linkedin, MapPin } from "lucide-react"

const featuredCities = [
  { name: "Aix-en-Provence", slug: "aix-en-provence" },
  { name: "Marseille", slug: "marseille" },
  { name: "Nice", slug: "nice" },
  { name: "Toulon", slug: "toulon" },
  { name: "Avignon", slug: "avignon" },
  { name: "Montpellier", slug: "montpellier" },
]

export function Footer() {
  return (
    <footer className="section-dark">
      {/* CTA Section */}
      <div className="border-b border-navy-light">
        <div className="container mx-auto px-4 py-32">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
              Creons Quelque Chose <span className="text-gradient font-extrabold">Ensemble</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Pret a demarrer votre projet ? Contactez-nous aujourd&apos;hui et creons quelque chose d&apos;incroyable.
            </p>
            <Link href="/contact">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                Commencer Maintenant
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* About */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-lg">H</span>
              </div>
              <span className="text-white font-bold text-xl">Agence HDS</span>
            </div>
            <p className="text-gray-400">
              Agence de developpement web experte en creation de sites internet et solutions digitales sur mesure.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-navy-light flex items-center justify-center hover:bg-primary transition-colors" aria-label="Suivez-nous sur Facebook">
                <Facebook className="text-white" size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-navy-light flex items-center justify-center hover:bg-primary transition-colors" aria-label="Suivez-nous sur Twitter">
                <Twitter className="text-white" size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-navy-light flex items-center justify-center hover:bg-primary transition-colors" aria-label="Suivez-nous sur Instagram">
                <Instagram className="text-white" size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-navy-light flex items-center justify-center hover:bg-primary transition-colors" aria-label="Suivez-nous sur LinkedIn">
                <Linkedin className="text-white" size={20} />
              </a>
            </div>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Liens Utiles</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="text-gray-400 hover:text-primary transition-colors">Accueil</Link></li>
              <li><Link href="/a-propos" className="text-gray-400 hover:text-primary transition-colors">A Propos</Link></li>
              <li><Link href="/services" className="text-gray-400 hover:text-primary transition-colors">Services</Link></li>
              <li><Link href="/projets" className="text-gray-400 hover:text-primary transition-colors">Portfolio</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Communaute</h3>
            <ul className="space-y-3">
              <li><Link href="/blog" className="text-gray-400 hover:text-primary transition-colors">Blog</Link></li>
              <li><Link href="/tarifs" className="text-gray-400 hover:text-primary transition-colors">Tarifs</Link></li>
              <li><Link href="/contact" className="text-gray-400 hover:text-primary transition-colors">Support</Link></li>
              <li><Link href="/villes" className="text-gray-400 hover:text-primary transition-colors">Villes couvertes</Link></li>
            </ul>
          </div>

          {/* Villes */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Nos Villes
            </h3>
            <ul className="space-y-3">
              {featuredCities.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/${city.slug}/creation-site-web`}
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/villes"
                  className="text-primary hover:text-primary/80 transition-colors text-sm font-semibold inline-flex items-center gap-1"
                >
                  Voir toutes les villes &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Restons en Contact</h3>
            <div className="space-y-4">
              <Input
                type="email"
                placeholder="Votre email"
                className="bg-navy-light border-navy-light text-white placeholder:text-gray-500"
              />
              <Button className="w-full bg-primary hover:bg-primary/90 text-white">
                S&apos;abonner
              </Button>
            </div>
            <p className="text-gray-400 text-sm mt-4">
              Abonnez-vous a notre newsletter pour les mises a jour et insights.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-navy-light mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} Agence HDS. Tous droits reserves.
            </p>
            <div className="flex gap-4 text-sm">
              <Link href="/mentions-legales" className="text-gray-400 hover:text-primary transition-colors">
                Mentions legales
              </Link>
              <span className="text-gray-600">|</span>
              <Link href="/contact" className="text-gray-400 hover:text-primary transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
