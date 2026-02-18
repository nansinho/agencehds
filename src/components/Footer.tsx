import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Facebook, Twitter, Instagram, Linkedin, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface City {
  nom: string;
  slug: string;
  region: string;
}

const Footer = () => {
  const { settings } = useSiteSettings();
  const [featuredCities, setFeaturedCities] = useState<City[]>([]);

  useEffect(() => {
    const fetchFeaturedCities = async () => {
      const { data } = await supabase
        .from("city_pages")
        .select("nom, slug, region")
        .eq("statut", "published")
        .order("nom", { ascending: true })
        .limit(6);
      
      if (data) setFeaturedCities(data);
    };
    
    fetchFeaturedCities();
  }, []);
  return (
    <footer className="section-dark">
      {/* CTA Section */}
      <div className="border-b border-navy-light">
        <div className="container mx-auto px-4 py-32">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
              Créons Quelque Chose <span className="text-gradient font-extrabold">Ensemble</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Prêt à démarrer votre projet ? Contactez-nous aujourd'hui et créons quelque chose d'incroyable.
            </p>
            <Link to="/commander" title="Configurez et commandez votre site web sur mesure">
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
            <span className="text-white font-bold text-xl">{settings.siteName}</span>
            </div>
            <p className="text-gray-400">
              {settings.description}
            </p>
            <div className="flex gap-4">
              <a href="https://www.facebook.com/HaruaDesignSolutions" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-navy-light flex items-center justify-center hover:bg-primary transition-colors" aria-label="Suivez Agence HDS sur Facebook" title="Page Facebook Agence HDS">
                <Facebook className="text-white" size={20} />
              </a>
              <a href="https://www.linkedin.com/in/nans-harua/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-navy-light flex items-center justify-center hover:bg-primary transition-colors" aria-label="Suivez Nans Harua sur LinkedIn" title="Profil LinkedIn du fondateur">
                <Linkedin className="text-white" size={20} />
              </a>
            </div>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Liens Utiles</h3>
            <ul className="space-y-3">
              <li><Link to="/" title="Retour à la page d'accueil Agence HDS" className="text-gray-400 hover:text-primary transition-colors">Accueil</Link></li>
              <li><Link to="/a-propos" title="Découvrez l'histoire de l'Agence HDS" className="text-gray-400 hover:text-primary transition-colors">À Propos</Link></li>
              <li><Link to="/services" title="Nos services de développement web et digital" className="text-gray-400 hover:text-primary transition-colors">Services</Link></li>
              <li><Link to="/projets" title="Nos réalisations et projets web" className="text-gray-400 hover:text-primary transition-colors">Portfolio</Link></li>
              <li><Link to="/contact" title="Contactez-nous pour un devis gratuit" className="text-gray-400 hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Communauté</h3>
            <ul className="space-y-3">
              <li><Link to="/blog" title="Articles et conseils sur le développement web" className="text-gray-400 hover:text-primary transition-colors">Blog</Link></li>
              <li><Link to="/tarifs" title="Nos tarifs de création de sites web" className="text-gray-400 hover:text-primary transition-colors">Tarifs</Link></li>
              <li><Link to="/commander" title="Commander votre site web en ligne" className="text-gray-400 hover:text-primary transition-colors">Commander</Link></li>
              <li><Link to="/villes-couvertes" title="Nos zones d'intervention en France" className="text-gray-400 hover:text-primary transition-colors">Villes couvertes</Link></li>
              <li><Link to="/sitemap" title="Plan complet du site Agence HDS" className="text-gray-400 hover:text-primary transition-colors">Plan du site</Link></li>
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
                    to={`/ville/${city.slug}`} 
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                  >
                    {city.nom}
                  </Link>
                </li>
              ))}
              <li>
                <Link 
                  to="/villes-couvertes" 
                  className="text-primary hover:text-primary/80 transition-colors text-sm font-semibold inline-flex items-center gap-1"
                >
                  Voir toutes les villes →
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Restons en Contact</h3>
            <div className="space-y-4">
              <Input 
                type="email" 
                placeholder="Votre email" 
                className="bg-navy-light border-navy-light text-white placeholder:text-gray-500"
              />
              <Button className="w-full bg-primary hover:bg-primary/90 text-white">
                S'abonner
              </Button>
            </div>
            <p className="text-gray-400 text-sm mt-4">
              Abonnez-vous à notre newsletter pour les mises à jour et insights.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-navy-light mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} {settings.siteName}. Tous droits réservés.
            </p>
            <div className="flex gap-4 text-sm">
              <Link to="/sitemap" title="Plan du site Agence HDS" className="text-gray-400 hover:text-primary transition-colors">
                Plan du site
              </Link>
              <span className="text-gray-600">|</span>
              <Link to="/mentions-legales" title="Mentions légales Agence HDS" className="text-gray-400 hover:text-primary transition-colors">
                Mentions légales
              </Link>
              <span className="text-gray-600">|</span>
              <Link to="/contact" title="Contactez Agence HDS" className="text-gray-400 hover:text-primary transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
