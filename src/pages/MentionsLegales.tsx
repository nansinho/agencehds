import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Scale, Building2, Globe, Shield, AlertTriangle, Database, Cookie, Gavel } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import Breadcrumb from "@/components/Breadcrumb";

const sections = [
  {
    icon: Building2,
    title: "Éditeur du site",
    id: "editeur",
  },
  {
    icon: Globe,
    title: "Directeur de la publication",
    id: "directeur",
  },
  {
    icon: Shield,
    title: "Hébergement",
    id: "hebergement",
  },
  {
    icon: Scale,
    title: "Propriété intellectuelle",
    id: "propriete",
  },
  {
    icon: AlertTriangle,
    title: "Limitation de responsabilité",
    id: "responsabilite",
  },
  {
    icon: Database,
    title: "Données personnelles",
    id: "donnees",
  },
  {
    icon: Cookie,
    title: "Cookies",
    id: "cookies",
  },
  {
    icon: Gavel,
    title: "Droit applicable",
    id: "droit",
  },
];

const MentionsLegales = () => {
  const { settings } = useSiteSettings();

  const renderSectionContent = (id: string) => {
    switch (id) {
      case "editeur":
        return (
          <div className="space-y-3">
            <p className="text-gray-300 leading-relaxed">
              Le présent site est édité par :
            </p>
            <ul className="space-y-2 text-gray-400">
              <li><span className="text-gray-300 font-medium">Raison sociale :</span> {settings.siteName}</li>
              <li><span className="text-gray-300 font-medium">Forme juridique :</span> Micro-entreprise</li>
              <li><span className="text-gray-300 font-medium">SIRET :</span> 810 696 096 00041</li>
              <li><span className="text-gray-300 font-medium">Adresse :</span> {settings.address}</li>
              <li><span className="text-gray-300 font-medium">Email :</span> {settings.contactEmail}</li>
              <li><span className="text-gray-300 font-medium">Téléphone :</span> {settings.phone}</li>
              <li><span className="text-gray-300 font-medium">Site web :</span> {settings.siteUrl}</li>
            </ul>
          </div>
        );
      case "directeur":
        return (
          <p className="text-gray-400 leading-relaxed">
            Le directeur de la publication du site {settings.siteUrl} est le représentant légal
            de {settings.siteName}. Pour toute question relative au contenu publié sur ce site,
            vous pouvez nous contacter à l'adresse : {settings.contactEmail}.
          </p>
        );
      case "hebergement":
        return (
          <div className="space-y-3">
            <p className="text-gray-300 leading-relaxed">
              Le site est hébergé par :
            </p>
            <ul className="space-y-2 text-gray-400">
              <li><span className="text-gray-300 font-medium">Hébergeur :</span> Hostinger International Ltd</li>
              <li><span className="text-gray-300 font-medium">Type :</span> Serveur VPS privé</li>
              <li><span className="text-gray-300 font-medium">Adresse :</span> 61 Lordou Vironos Street, 6023 Larnaca, Chypre</li>
              <li><span className="text-gray-300 font-medium">Site web :</span> hostinger.fr</li>
            </ul>
          </div>
        );
      case "propriete":
        return (
          <div className="space-y-3 text-gray-400 leading-relaxed">
            <p>
              L'ensemble des contenus présents sur le site {settings.siteUrl} (textes, images, graphismes,
              logo, icônes, sons, logiciels, etc.) est protégé par les dispositions du Code de la propriété
              intellectuelle et par les lois françaises et internationales relatives à la propriété intellectuelle.
            </p>
            <p>
              Toute reproduction, représentation, modification, publication, adaptation de tout ou partie des
              éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite sans l'autorisation
              écrite préalable de {settings.siteName}.
            </p>
            <p>
              Toute exploitation non autorisée du site ou de l'un quelconque des éléments qu'il contient sera
              considérée comme constitutive d'une contrefaçon et poursuivie conformément aux dispositions des
              articles L.335-2 et suivants du Code de la propriété intellectuelle.
            </p>
          </div>
        );
      case "responsabilite":
        return (
          <div className="space-y-3 text-gray-400 leading-relaxed">
            <p>
              {settings.siteName} s'efforce d'assurer au mieux l'exactitude et la mise à jour des informations
              diffusées sur son site, dont elle se réserve le droit de corriger, à tout moment et sans préavis,
              le contenu.
            </p>
            <p>
              Toutefois, {settings.siteName} ne peut garantir l'exactitude, la précision ou l'exhaustivité des
              informations mises à disposition sur ce site. En conséquence, {settings.siteName} décline toute
              responsabilité pour toute imprécision, inexactitude ou omission portant sur des informations
              disponibles sur ce site.
            </p>
            <p>
              {settings.siteName} ne saurait être tenue responsable de tout dommage, direct ou indirect,
              quelles qu'en soient les causes, origines, natures ou conséquences, provoqué à raison de l'accès
              de quiconque au site ou de l'impossibilité d'y accéder.
            </p>
          </div>
        );
      case "donnees":
        return (
          <div className="space-y-3 text-gray-400 leading-relaxed">
            <p>
              Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi
              Informatique et Libertés du 6 janvier 1978 modifiée, vous disposez d'un droit d'accès,
              de rectification, de suppression et d'opposition au traitement de vos données personnelles.
            </p>
            <p>
              Pour exercer ces droits ou pour toute question sur le traitement de vos données,
              vous pouvez nous contacter à l'adresse : {settings.contactEmail}.
            </p>
            <p>
              Pour en savoir plus sur la gestion de vos données personnelles et vos droits,
              consultez notre{" "}
              <Link to="/politique-cookies" className="text-primary hover:text-primary/80 transition-colors underline">
                politique de cookies et de confidentialité
              </Link>.
            </p>
          </div>
        );
      case "cookies":
        return (
          <div className="space-y-3 text-gray-400 leading-relaxed">
            <p>
              Le site {settings.siteUrl} utilise des cookies pour améliorer l'expérience utilisateur,
              réaliser des statistiques de visites et proposer des contenus adaptés.
            </p>
            <p>
              Lors de votre première visite, un bandeau vous informe de l'utilisation de cookies et
              vous permet de les accepter ou de les refuser. Vous pouvez à tout moment modifier vos
              préférences.
            </p>
            <p>
              Pour plus d'informations sur les cookies utilisés et la gestion de vos préférences,
              consultez notre{" "}
              <Link to="/politique-cookies" className="text-primary hover:text-primary/80 transition-colors underline">
                politique de cookies et RGPD
              </Link>.
            </p>
          </div>
        );
      case "droit":
        return (
          <div className="space-y-3 text-gray-400 leading-relaxed">
            <p>
              Les présentes mentions légales sont régies par le droit français. En cas de litige,
              et après tentative de résolution amiable, les tribunaux français seront seuls compétents.
            </p>
            <p>
              Conformément aux dispositions du Code de la consommation concernant le règlement amiable des litiges,
              le client peut recourir au service de médiation proposé par {settings.siteName}. Le médiateur
              peut être joint par voie électronique à l'adresse : {settings.contactEmail}.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-navy-dark">
      <UniversalSEO
        title="Mentions Légales - Agence HDS"
        description="Mentions légales du site Agence HDS. Informations sur l'éditeur, l'hébergeur, la propriété intellectuelle et la protection des données personnelles."
      />
      <Header />
      <Breadcrumb />
      <PageHero
        title={{ white: "Mentions", gradient: "Légales" }}
        subtitle="Informations légales conformément à la législation française"
        icon={<Scale className="w-12 h-12 text-primary" />}
      />

      <main className="py-16">
        <div className="container mx-auto px-4 max-w-4xl space-y-6">
          {sections.map((section, index) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <Card className="bg-navy-medium/50 border-navy-light hover:border-primary/30 transition-colors">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                      <section.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-white mb-4">{section.title}</h2>
                      {renderSectionContent(section.id)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="text-center pt-8"
          >
            <p className="text-gray-500 text-sm">
              Dernière mise à jour : Février 2026
            </p>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MentionsLegales;
