import { Button } from "@/components/ui/button";
import { Menu, Shield, User, Building2, Briefcase, BookOpen, MapPin, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logoOfficial from "@/assets/logo-official.svg";
import { useAuth } from "@/hooks/useAuth";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const location = useLocation();
  const { user, isAdmin } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50 md:bg-[#0a1118]/98">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
            <Link to="/" className="flex items-center">
              <img 
                src={logoOfficial} 
                alt="Logo Agence HDS - Agence Digitale Créative basée à Aix-en-Provence" 
                className="h-12 transition-transform duration-300 hover:scale-110"
                width="120"
                height="48"
              />
            </Link>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                {location.pathname === '/' ? (
                  <a href="#home" className="text-white hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                    Accueil
                  </a>
                ) : (
                  <Link to="/" className="text-foreground hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                    Accueil
                  </Link>
                )}
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className="text-sm font-medium bg-transparent hover:bg-muted/50 data-[state=open]:bg-muted/50">
                  À propos
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-[600px] p-4">
                    <div className="grid grid-cols-2 gap-3">
                      <NavigationMenuLink asChild>
                        <Link to="/a-propos" className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/40 hover:bg-card/80 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                              <Building2 className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              L'entreprise
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Découvrez notre histoire, nos valeurs et notre équipe passionnée
                          </p>
                        </Link>
                      </NavigationMenuLink>

                      <NavigationMenuLink asChild>
                        <Link to="/services" className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/40 hover:bg-card/80 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                              <Briefcase className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              Services
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Nos solutions web sur mesure pour votre réussite digitale
                          </p>
                        </Link>
                      </NavigationMenuLink>

                      <NavigationMenuLink asChild>
                        <Link to="/blog" className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/40 hover:bg-card/80 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                              <BookOpen className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              Blog
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Actualités, conseils et tendances du web et du digital
                          </p>
                        </Link>
                      </NavigationMenuLink>

                      <NavigationMenuLink asChild>
                        <Link to="/villes-couvertes" className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/40 hover:bg-card/80 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                              <MapPin className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              Villes couvertes
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Notre présence locale dans toute la France
                          </p>
                        </Link>
                      </NavigationMenuLink>
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/projets" className="text-foreground hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                  Projets
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/tarifs" className="text-foreground hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                  Tarifs
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/contact" className="text-foreground hover:text-primary transition-colors text-sm font-medium px-3 py-2">
                  Contact
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user && !isAdmin && (
              <Link to="/client-dashboard">
                <Button variant="outline" className="rounded-lg px-4 h-10 text-sm">
                  <User className="h-4 w-4 mr-2" />
                  Mon Espace
                </Button>
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin">
                <Button variant="outline" className="rounded-lg px-4 h-10 text-sm">
                  <Shield className="h-4 w-4 mr-2" />
                  Admin
                </Button>
              </Link>
            )}
            {!user && (
              <Link to="/login">
                <Button variant="ghost" className="rounded-lg px-4 h-10 text-sm">
                  Connexion
                </Button>
              </Link>
            )}
            <Link to="/commander">
              <Button className="bg-primary hover:bg-primary/90 text-white rounded-lg px-6 h-10 text-sm">
                Commencer
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white p-2 rounded-lg hover:bg-muted/50 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Fermer le menu de navigation" : "Ouvrir le menu de navigation"}
            aria-expanded={isMenuOpen}
          >
            <Menu size={24} aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/50 bg-background/98 backdrop-blur-md">
            <nav className="flex flex-col gap-2">
              {location.pathname === '/' ? (
                <a 
                  href="#home" 
                  className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Accueil
                </a>
              ) : (
                <Link 
                  to="/" 
                  className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Accueil
                </Link>
              )}
              
              <div className="space-y-1">
                <button 
                  onClick={() => setIsAboutOpen(!isAboutOpen)}
                  className="w-full text-left text-foreground font-semibold flex items-center justify-between px-3 py-2.5 hover:bg-muted/50 rounded-lg transition-all"
                  aria-label={isAboutOpen ? "Fermer le sous-menu À propos" : "Ouvrir le sous-menu À propos"}
                  aria-expanded={isAboutOpen}
                >
                  À propos 
                  <ChevronDown className={cn("h-4 w-4 transition-transform", isAboutOpen && "rotate-180")} aria-hidden="true" />
                </button>
                {isAboutOpen && (
                  <div className="pl-4 space-y-1 mt-1">
                    <Link 
                      to="/a-propos" 
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-muted/30 transition-all text-sm px-3 py-2 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Building2 className="h-4 w-4 text-primary/60" />
                      L'entreprise
                    </Link>
                    <Link 
                      to="/services" 
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-muted/30 transition-all text-sm px-3 py-2 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Briefcase className="h-4 w-4 text-primary/60" />
                      Services
                    </Link>
                    <Link 
                      to="/blog" 
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-muted/30 transition-all text-sm px-3 py-2 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <BookOpen className="h-4 w-4 text-primary/60" />
                      Blog
                    </Link>
                    <Link 
                      to="/villes-couvertes" 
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
                to="/projets" 
                className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Projets
              </Link>
              <Link 
                to="/tarifs" 
                className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Tarifs
              </Link>
              <Link 
                to="/contact" 
                className="text-foreground hover:text-primary hover:bg-muted/50 transition-all font-medium px-3 py-2.5 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>
              
              <div className="flex flex-col gap-2 pt-4 mt-2 border-t border-border/50">
                {user && !isAdmin && (
                  <Link to="/client-dashboard" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="outline" className="w-full justify-start">
                      <User className="h-4 w-4 mr-2" />
                      Mon Espace
                    </Button>
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="outline" className="w-full justify-start">
                      <Shield className="h-4 w-4 mr-2" />
                      Admin
                    </Button>
                  </Link>
                )}
                {!user && (
                  <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Connexion
                    </Button>
                  </Link>
                )}
                <Link to="/commander" onClick={() => setIsMenuOpen(false)}>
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
  );
};

export default Header;
