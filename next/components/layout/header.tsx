"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { Menu, Building2, Briefcase, BookOpen, MapPin, ChevronDown, X } from "lucide-react"
import { cn } from "@/lib/utils"

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAboutOpen, setIsAboutOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <span className="text-white font-bold text-xl">Agence HDS</span>
          </Link>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <Link href="/" className="text-foreground hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                  Accueil
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className="text-sm font-medium bg-transparent hover:bg-muted/50 data-[state=open]:bg-muted/50">
                  A propos
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-[600px] p-4">
                    <div className="grid grid-cols-2 gap-3">
                      <NavigationMenuLink asChild>
                        <Link href="/a-propos" className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/40 hover:bg-card/80 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                              <Building2 className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              L&apos;entreprise
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Decouvrez notre histoire, nos valeurs et notre equipe passionnee
                          </p>
                        </Link>
                      </NavigationMenuLink>

                      <NavigationMenuLink asChild>
                        <Link href="/services" className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/40 hover:bg-card/80 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                              <Briefcase className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              Services
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Nos solutions web sur mesure pour votre reussite digitale
                          </p>
                        </Link>
                      </NavigationMenuLink>

                      <NavigationMenuLink asChild>
                        <Link href="/blog" className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/40 hover:bg-card/80 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                              <BookOpen className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              Blog
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Actualites, conseils et tendances du web et du digital
                          </p>
                        </Link>
                      </NavigationMenuLink>

                      <NavigationMenuLink asChild>
                        <Link href="/villes" className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/40 hover:bg-card/80 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                              <MapPin className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              Villes couvertes
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Notre presence locale dans toute la France
                          </p>
                        </Link>
                      </NavigationMenuLink>
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/projets" className="text-foreground hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                  Projets
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/tarifs" className="text-foreground hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                  Tarifs
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/contact" className="text-foreground hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                  Contact
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/contact">
              <Button className="bg-primary hover:bg-primary/90 text-white rounded-lg px-6 h-10 text-sm">
                Commencer
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/50 bg-background/98 backdrop-blur-md">
            <nav className="flex flex-col gap-2">
              <Link
                href="/"
                className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Accueil
              </Link>

              <div className="space-y-1">
                <button
                  onClick={() => setIsAboutOpen(!isAboutOpen)}
                  className="w-full text-left text-foreground font-semibold flex items-center justify-between px-3 py-2.5 hover:bg-muted/50 rounded-lg transition-all"
                >
                  A propos
                  <ChevronDown className={cn("h-4 w-4 transition-transform", isAboutOpen && "rotate-180")} />
                </button>
                {isAboutOpen && (
                  <div className="pl-4 space-y-1 mt-1">
                    <Link
                      href="/a-propos"
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-muted/30 transition-all text-sm px-3 py-2 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Building2 className="h-4 w-4 text-primary/60" />
                      L&apos;entreprise
                    </Link>
                    <Link
                      href="/services"
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-muted/30 transition-all text-sm px-3 py-2 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Briefcase className="h-4 w-4 text-primary/60" />
                      Services
                    </Link>
                    <Link
                      href="/blog"
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-muted/30 transition-all text-sm px-3 py-2 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <BookOpen className="h-4 w-4 text-primary/60" />
                      Blog
                    </Link>
                    <Link
                      href="/villes"
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-muted/30 transition-all text-sm px-3 py-2 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <MapPin className="h-4 w-4 text-primary/60" />
                      Villes couvertes
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href="/projets"
                className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Projets
              </Link>
              <Link
                href="/tarifs"
                className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Tarifs
              </Link>
              <Link
                href="/contact"
                className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>

              <div className="flex flex-col gap-2 pt-4 mt-2 border-t border-border/50">
                <Link href="/contact" onClick={() => setIsMenuOpen(false)}>
                  <Button className="bg-primary hover:bg-primary/90 text-white w-full">
                    Commencer
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
