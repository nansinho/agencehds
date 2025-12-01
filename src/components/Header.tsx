import { Button } from "@/components/ui/button";
import { Menu, Shield, User } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logoOfficial from "@/assets/logo-official.svg";
import { useAuth } from "@/hooks/useAuth";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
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
          <nav className="hidden md:flex items-center gap-8">
            {location.pathname === '/' ? (
              <>
                <a href="#home" className="text-white hover:text-primary transition-colors text-sm">Accueil</a>
                <Link to="/services" className="text-gray-400 hover:text-primary transition-colors text-sm">Services</Link>
                <Link to="/a-propos" className="text-gray-400 hover:text-primary transition-colors text-sm">À Propos</Link>
                <Link to="/tarifs" className="text-gray-400 hover:text-primary transition-colors text-sm">Tarifs</Link>
                <Link to="/projets" className="text-gray-400 hover:text-primary transition-colors text-sm">Projets</Link>
                <Link to="/blog" className="text-gray-400 hover:text-primary transition-colors text-sm">Blog</Link>
                <Link to="/contact" className="text-gray-400 hover:text-primary transition-colors text-sm">Contact</Link>
              </>
            ) : (
              <>
                <Link to="/" className="text-white hover:text-primary transition-colors text-sm">Accueil</Link>
                <Link to="/services" className="text-gray-400 hover:text-primary transition-colors text-sm">Services</Link>
                <Link to="/a-propos" className="text-gray-400 hover:text-primary transition-colors text-sm">À Propos</Link>
                <Link to="/tarifs" className="text-gray-400 hover:text-primary transition-colors text-sm">Tarifs</Link>
                <Link to="/projets" className="text-gray-400 hover:text-primary transition-colors text-sm">Projets</Link>
                <Link to="/blog" className="text-gray-400 hover:text-primary transition-colors text-sm">Blog</Link>
                <Link to="/contact" className="text-gray-400 hover:text-primary transition-colors text-sm">Contact</Link>
              </>
            )}
          </nav>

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
            className="md:hidden text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <Menu size={24} />
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-navy-light">
            <nav className="flex flex-col gap-4">
              {location.pathname === '/' ? (
                <>
                  <a href="#home" className="text-white hover:text-primary transition-colors">Accueil</a>
                  <Link to="/services" className="text-white hover:text-primary transition-colors">Services</Link>
                  <Link to="/a-propos" className="text-white hover:text-primary transition-colors">À Propos</Link>
                  <Link to="/tarifs" className="text-white hover:text-primary transition-colors">Tarifs</Link>
                  <Link to="/projets" className="text-white hover:text-primary transition-colors">Projets</Link>
                  <Link to="/blog" className="text-white hover:text-primary transition-colors">Blog</Link>
                  <Link to="/contact" className="text-white hover:text-primary transition-colors">Contact</Link>
                </>
              ) : (
                <>
                  <Link to="/" className="text-white hover:text-primary transition-colors">Accueil</Link>
                  <Link to="/services" className="text-white hover:text-primary transition-colors">Services</Link>
                  <Link to="/a-propos" className="text-white hover:text-primary transition-colors">À Propos</Link>
                  <Link to="/tarifs" className="text-white hover:text-primary transition-colors">Tarifs</Link>
                  <Link to="/projets" className="text-white hover:text-primary transition-colors">Projets</Link>
                  <Link to="/blog" className="text-white hover:text-primary transition-colors">Blog</Link>
                  <Link to="/contact" className="text-white hover:text-primary transition-colors">Contact</Link>
                </>
              )}
              <div className="flex flex-col gap-2 pt-4">
                {user && !isAdmin && (
                  <Link to="/client-dashboard">
                    <Button variant="outline" className="w-full">
                      <User className="h-4 w-4 mr-2" />
                      Mon Espace
                    </Button>
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin">
                    <Button variant="outline" className="w-full">
                      <Shield className="h-4 w-4 mr-2" />
                      Admin
                    </Button>
                  </Link>
                )}
                {!user && (
                  <Link to="/login">
                    <Button variant="ghost" className="w-full">
                      Connexion
                    </Button>
                  </Link>
                )}
                <Link to="/commander">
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
