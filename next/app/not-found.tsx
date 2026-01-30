import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center space-y-8 max-w-lg">
        <div className="space-y-4">
          <h1 className="text-8xl font-extrabold text-primary">404</h1>
          <h2 className="text-3xl font-bold text-white">Page non trouvee</h2>
          <p className="text-gray-400">
            Desoled, la page que vous recherchez n&apos;existe pas ou a ete deplacee.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              <Home className="w-4 h-4 mr-2" />
              Retour a l&apos;accueil
            </Button>
          </Link>
          <Button variant="outline" size="lg" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Page precedente
          </Button>
        </div>

        <div className="pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4">
            Vous cherchez peut-etre :
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <Link href="/services" className="text-sm text-primary hover:underline">
              Services
            </Link>
            <span className="text-muted-foreground">·</span>
            <Link href="/tarifs" className="text-sm text-primary hover:underline">
              Tarifs
            </Link>
            <span className="text-muted-foreground">·</span>
            <Link href="/projets" className="text-sm text-primary hover:underline">
              Projets
            </Link>
            <span className="text-muted-foreground">·</span>
            <Link href="/contact" className="text-sm text-primary hover:underline">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
