import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Facebook, Twitter, Instagram, Linkedin, MapPin } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const getFooterContent = (pathname: string, siteName: string) => {
  if (pathname === "/") {
    return (
      <p>
        {siteName} est une agence spécialisée dans la{" "}
        <Link to="/services" className="text-primary hover:text-primary/80 transition-colors">création de sites web</Link>{" "}
        sur mesure, intégrant les dernières technologies d'intelligence artificielle. Depuis 2015, nous accompagnons
        entreprises et entrepreneurs dans leur transformation digitale avec des solutions performantes et innovantes.
        Découvrez nos{" "}
        <Link to="/tarifs" className="text-primary hover:text-primary/80 transition-colors">tarifs transparents</Link>{" "}
        et notre{" "}
        <Link to="/a-propos" className="text-primary hover:text-primary/80 transition-colors">histoire</Link>.
      </p>
    );
  }
  if (pathname === "/services" || pathname.startsWith("/services/")) {
    return (
      <p>
        De la conception à la mise en ligne, {siteName} propose des{" "}
        <Link to="/tarifs" className="text-primary hover:text-primary/80 transition-colors">offres adaptées</Link>{" "}
        à chaque besoin : sites vitrines, e-commerce, applications web et maintenance technique.
        Chaque projet est conçu sur mesure avec les meilleures technologies du marché.{" "}
        <Link to="/commander" className="text-primary hover:text-primary/80 transition-colors">Lancez votre projet</Link>{" "}
        dès aujourd'hui.
      </p>
    );
  }
  if (pathname === "/tarifs") {
    return (
      <p>
        Chez {siteName}, nous croyons en la transparence tarifaire. Nos{" "}
        <Link to="/services" className="text-primary hover:text-primary/80 transition-colors">services</Link>{" "}
        sont proposés à des prix justes, sans frais cachés. Chaque offre inclut un accompagnement personnalisé
        et un suivi de qualité.{" "}
        <Link to="/commander" className="text-primary hover:text-primary/80 transition-colors">Commander votre site</Link>{" "}
        ou{" "}
        <Link to="/contact" className="text-primary hover:text-primary/80 transition-colors">contactez-nous</Link>{" "}
        pour un devis sur mesure.
      </p>
    );
  }
  if (pathname === "/a-propos") {
    return (
      <p>
        Fondée en 2015, {siteName} est née d'une passion pour le développement web et l'innovation digitale.
        Découvrez nos{" "}
        <Link to="/projets" className="text-primary hover:text-primary/80 transition-colors">réalisations</Link>{" "}
        et laissez-nous vous accompagner dans votre prochain projet.{" "}
        <Link to="/contact" className="text-primary hover:text-primary/80 transition-colors">Prenez contact</Link>{" "}
        avec notre équipe.
      </p>
    );
  }
  if (pathname === "/projets" || pathname.startsWith("/projet/")) {
    return (
      <p>
        Chaque projet réalisé par {siteName} reflète notre engagement envers la qualité et l'innovation.
        Explorez notre portfolio et imaginez ce que nous pouvons créer ensemble. Consultez nos{" "}
        <Link to="/services" className="text-primary hover:text-primary/80 transition-colors">services</Link>{" "}
        et{" "}
        <Link to="/commander" className="text-primary hover:text-primary/80 transition-colors">lancez votre projet</Link>.
      </p>
    );
  }
  if (pathname === "/blog" || pathname.startsWith("/blog/")) {
    return (
      <p>
        Retrouvez sur notre blog des articles, conseils et ressources sur le développement web,
        le SEO et les tendances digitales. {siteName} partage son expertise pour vous aider à réussir en ligne.
        Découvrez aussi nos{" "}
        <Link to="/services" className="text-primary hover:text-primary/80 transition-colors">services</Link>{" "}
        ou{" "}
        <Link to="/contact" className="text-primary hover:text-primary/80 transition-colors">contactez-nous</Link>.
      </p>
    );
  }
  if (pathname === "/contact") {
    return (
      <p>
        Une question, un projet en tête ? L'équipe {siteName} est à votre écoute pour échanger sur vos besoins.
        Consultez nos{" "}
        <Link to="/tarifs" className="text-primary hover:text-primary/80 transition-colors">tarifs</Link>{" "}
        et nos{" "}
        <Link to="/services" className="text-primary hover:text-primary/80 transition-colors">services</Link>{" "}
        pour préparer votre demande.
      </p>
    );
  }
  if (pathname === "/villes-couvertes" || pathname.startsWith("/ville/")) {
    return (
      <p>
        {siteName} accompagne des clients partout en France dans la création de leur présence digitale.
        Où que vous soyez, bénéficiez de nos{" "}
        <Link to="/services" className="text-primary hover:text-primary/80 transition-colors">services</Link>{" "}
        de création web et de notre expertise locale.{" "}
        <Link to="/contact" className="text-primary hover:text-primary/80 transition-colors">Contactez-nous</Link>{" "}
        pour discuter de votre projet.
      </p>
    );
  }
  // Default
  return (
    <p>
      {siteName} conçoit des sites web sur mesure avec les dernières technologies et l'intelligence artificielle.
      Découvrez nos{" "}
      <Link to="/services" className="text-primary hover:text-primary/80 transition-colors">services</Link>,
      consultez nos{" "}
      <Link to="/tarifs" className="text-primary hover:text-primary/80 transition-colors">tarifs</Link>{" "}
      ou{" "}
      <Link to="/contact" className="text-primary hover:text-primary/80 transition-colors">contactez-nous</Link>{" "}
      pour donner vie à votre projet digital.
    </p>
  );
};

interface City {
  nom: string;
  slug: string;
  region: string;
}

const Footer = () => {
  const { settings } = useSiteSettings();
  const location = useLocation();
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
            <Link to="/commander">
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
              <li><Link to="/" className="text-gray-400 hover:text-primary transition-colors">Accueil</Link></li>
              <li><Link to="/a-propos" className="text-gray-400 hover:text-primary transition-colors">À Propos</Link></li>
              <li><Link to="/services" className="text-gray-400 hover:text-primary transition-colors">Services</Link></li>
              <li><Link to="/projets" className="text-gray-400 hover:text-primary transition-colors">Portfolio</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Communauté</h3>
            <ul className="space-y-3">
              <li><Link to="/blog" className="text-gray-400 hover:text-primary transition-colors">Blog</Link></li>
              <li><Link to="/tarifs" className="text-gray-400 hover:text-primary transition-colors">Tarifs</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-primary transition-colors">Support</Link></li>
              <li><Link to="/villes-couvertes" className="text-gray-400 hover:text-primary transition-colors">Villes couvertes</Link></li>
              <li><Link to="/sitemap" className="text-gray-400 hover:text-primary transition-colors">Plan du site</Link></li>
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

        {/* Contextual Content */}
        <div className="border-t border-navy-light mt-12 pt-8 pb-4">
          <div className="max-w-4xl mx-auto text-gray-500 text-sm leading-relaxed">
            {getFooterContent(location.pathname, settings.siteName)}
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-navy-light mt-4 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} {settings.siteName}. Tous droits réservés.
            </p>
            <div className="flex gap-4 text-sm flex-wrap">
              <Link to="/sitemap" className="text-gray-400 hover:text-primary transition-colors">
                Plan du site
              </Link>
              <span className="text-gray-600">|</span>
              <Link to="/mentions-legales" className="text-gray-400 hover:text-primary transition-colors">
                Mentions légales
              </Link>
              <span className="text-gray-600">|</span>
              <Link to="/politique-cookies" className="text-gray-400 hover:text-primary transition-colors">
                Cookies & RGPD
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
