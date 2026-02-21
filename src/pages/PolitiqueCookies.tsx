import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Cookie, Shield, Settings, BarChart3, Megaphone, Clock, Globe, FileText, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import Breadcrumb from "@/components/Breadcrumb";

const PolitiqueCookies = () => {
  const { settings } = useSiteSettings();

  const cookieCategories = [
    {
      icon: Shield,
      name: "Cookies essentiels",
      description: "Ces cookies sont indispensables au fonctionnement du site. Ils permettent la navigation, l'accès aux zones sécurisées et le bon fonctionnement des fonctionnalités de base. Sans ces cookies, le site ne peut pas fonctionner correctement.",
      examples: "Authentification, préférences de cookies, sécurité CSRF",
      duration: "Session / 1 an",
      required: true,
    },
    {
      icon: BarChart3,
      name: "Cookies analytiques",
      description: "Ces cookies nous permettent de mesurer l'audience du site, de comprendre comment les visiteurs l'utilisent et d'identifier les pages les plus consultées. Ces données nous aident à améliorer continuellement l'expérience utilisateur.",
      examples: "Google Analytics, statistiques de visite, parcours utilisateur",
      duration: "13 mois maximum",
      required: false,
    },
    {
      icon: Megaphone,
      name: "Cookies marketing",
      description: "Ces cookies sont utilisés pour vous proposer des publicités pertinentes en fonction de vos centres d'intérêt. Ils permettent également de limiter le nombre de fois que vous voyez une publicité et d'en mesurer l'efficacité.",
      examples: "Publicités ciblées, réseaux sociaux, remarketing",
      duration: "13 mois maximum",
      required: false,
    },
  ];

  const rgpdRights = [
    {
      article: "Art. 15",
      name: "Droit d'accès",
      description: "Vous pouvez obtenir la confirmation que des données vous concernant sont ou ne sont pas traitées et, lorsqu'elles le sont, accéder à ces données.",
    },
    {
      article: "Art. 16",
      name: "Droit de rectification",
      description: "Vous pouvez obtenir la rectification de vos données personnelles lorsqu'elles sont inexactes ou incomplètes.",
    },
    {
      article: "Art. 17",
      name: "Droit à l'effacement",
      description: "Vous pouvez obtenir l'effacement de vos données personnelles dans certaines conditions prévues par le RGPD.",
    },
    {
      article: "Art. 18",
      name: "Droit à la limitation",
      description: "Vous pouvez demander la limitation du traitement de vos données dans certains cas prévus par le règlement.",
    },
    {
      article: "Art. 20",
      name: "Droit à la portabilité",
      description: "Vous avez le droit de recevoir vos données personnelles dans un format structuré et lisible par machine.",
    },
    {
      article: "Art. 21",
      name: "Droit d'opposition",
      description: "Vous pouvez vous opposer à tout moment au traitement de vos données personnelles à des fins de prospection commerciale.",
    },
  ];

  return (
    <div className="min-h-screen bg-navy-dark">
      <UniversalSEO
        title="Politique de Cookies & RGPD - Agence HDS"
        description="Politique de cookies et protection des données personnelles (RGPD) de l'Agence HDS. Découvrez comment nous utilisons vos données et exercez vos droits."
      />
      <Header />
      <Breadcrumb />
      <PageHero
        title={{ white: "Cookies &", gradient: "RGPD" }}
        subtitle="Comment nous protégeons vos données et respectons votre vie privée"
        icon={<Cookie className="w-12 h-12 text-primary" />}
      />

      <main className="py-16">
        <div className="container mx-auto px-4 max-w-4xl space-y-8">

          {/* Responsable du traitement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="bg-navy-medium/50 border-navy-light">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                    <Settings className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">Responsable du traitement</h2>
                    <div className="space-y-2 text-gray-400">
                      <p>Le responsable du traitement des données collectées sur ce site est :</p>
                      <ul className="space-y-1 mt-3">
                        <li><span className="text-gray-300 font-medium">Raison sociale :</span> {settings.siteName}</li>
                        <li><span className="text-gray-300 font-medium">SIRET :</span> 810 696 096 00041</li>
                        <li><span className="text-gray-300 font-medium">Email :</span> {settings.contactEmail}</li>
                        <li><span className="text-gray-300 font-medium">Téléphone :</span> {settings.phone}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Qu'est-ce qu'un cookie */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 }}
          >
            <Card className="bg-navy-medium/50 border-navy-light">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                    <Cookie className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">Qu'est-ce qu'un cookie ?</h2>
                    <div className="space-y-3 text-gray-400 leading-relaxed">
                      <p>
                        Un cookie est un petit fichier texte déposé sur votre appareil (ordinateur, tablette, smartphone)
                        lors de votre visite sur un site web. Il permet au site de mémoriser des informations sur votre
                        visite, comme votre langue préférée et d'autres paramètres.
                      </p>
                      <p>
                        Les cookies peuvent être déposés par le site que vous visitez (cookies "first-party") ou par
                        d'autres sites qui fournissent du contenu sur la page que vous consultez (cookies "third-party").
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Cookies utilisés */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Cookies utilisés sur notre site</h2>
            <div className="space-y-4">
              {cookieCategories.map((category, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                >
                  <Card className={`bg-navy-medium/50 border-navy-light hover:border-primary/30 transition-colors ${category.required ? "ring-1 ring-primary/20" : ""}`}>
                    <CardContent className="p-6 md:p-8">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                          <category.icon className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-lg font-bold text-white">{category.name}</h3>
                            {category.required && (
                              <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-medium">
                                Toujours actifs
                              </span>
                            )}
                          </div>
                          <p className="text-gray-400 leading-relaxed mb-3">{category.description}</p>
                          <div className="grid sm:grid-cols-2 gap-3 text-sm">
                            <div className="bg-navy-dark/50 rounded-lg p-3">
                              <span className="text-gray-500 text-xs uppercase tracking-wider">Exemples</span>
                              <p className="text-gray-300 mt-1">{category.examples}</p>
                            </div>
                            <div className="bg-navy-dark/50 rounded-lg p-3">
                              <span className="text-gray-500 text-xs uppercase tracking-wider">Durée</span>
                              <p className="text-gray-300 mt-1">{category.duration}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Gérer vos préférences */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
          >
            <Card className="bg-navy-medium/50 border-navy-light">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                    <Settings className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">Gérer vos préférences</h2>
                    <div className="space-y-3 text-gray-400 leading-relaxed">
                      <p>
                        Lors de votre première visite sur notre site, un bandeau de consentement vous permet
                        de choisir quels cookies vous souhaitez accepter. Vous pouvez modifier vos préférences
                        à tout moment en supprimant vos cookies depuis les paramètres de votre navigateur.
                      </p>
                      <p>
                        <span className="text-gray-300 font-medium">Via votre navigateur :</span> la plupart des navigateurs
                        vous permettent de gérer les cookies depuis leurs paramètres. Consultez l'aide de votre
                        navigateur pour plus d'informations.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Vos droits RGPD */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">
              Vos droits au titre du <span className="text-gradient">RGPD</span>
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {rgpdRights.map((right, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                >
                  <Card className="bg-navy-medium/50 border-navy-light h-full hover:border-primary/30 transition-colors">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded font-mono">
                          {right.article}
                        </span>
                        <h3 className="font-bold text-white text-sm">{right.name}</h3>
                      </div>
                      <p className="text-gray-400 text-sm leading-relaxed">{right.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Durée de conservation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
          >
            <Card className="bg-navy-medium/50 border-navy-light">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">Durée de conservation</h2>
                    <div className="space-y-3 text-gray-400 leading-relaxed">
                      <p>
                        Vos données personnelles sont conservées pendant la durée strictement nécessaire
                        à la finalité du traitement :
                      </p>
                      <ul className="space-y-2 ml-4">
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                          <span><span className="text-gray-300">Données de compte :</span> pendant toute la durée de la relation commerciale, puis 3 ans après la dernière interaction</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                          <span><span className="text-gray-300">Données de navigation :</span> 13 mois maximum conformément aux recommandations de la CNIL</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                          <span><span className="text-gray-300">Données de facturation :</span> 10 ans conformément aux obligations légales</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Transferts de données */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-navy-medium/50 border-navy-light">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                    <Globe className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">Transferts de données</h2>
                    <p className="text-gray-400 leading-relaxed">
                      Certains de nos prestataires techniques peuvent être situés en dehors de l'Union européenne.
                      Dans ce cas, nous nous assurons que des garanties appropriées sont mises en place
                      (clauses contractuelles types, certifications) pour protéger vos données conformément
                      au RGPD.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Modifications */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.35 }}
          >
            <Card className="bg-navy-medium/50 border-navy-light">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">Modifications de cette politique</h2>
                    <p className="text-gray-400 leading-relaxed">
                      Nous nous réservons le droit de modifier cette politique de cookies et de confidentialité
                      à tout moment. Toute modification sera publiée sur cette page avec une date de mise à jour.
                      Nous vous encourageons à consulter régulièrement cette page pour rester informé.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-gradient-to-br from-primary/10 to-navy-medium/50 border-primary/30">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 mt-1">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">Exercer vos droits</h2>
                    <div className="space-y-3 text-gray-400 leading-relaxed">
                      <p>
                        Pour exercer l'un de vos droits ou pour toute question relative à la protection
                        de vos données personnelles, vous pouvez nous contacter :
                      </p>
                      <ul className="space-y-2">
                        <li><span className="text-gray-300 font-medium">Par email :</span> {settings.contactEmail}</li>
                        <li><span className="text-gray-300 font-medium">Par courrier :</span> {settings.siteName} — {settings.address}</li>
                      </ul>
                      <p className="text-sm">
                        Vous pouvez également introduire une réclamation auprès de la{" "}
                        <span className="text-primary font-medium">CNIL</span> (Commission Nationale de l'Informatique
                        et des Libertés) si vous estimez que le traitement de vos données ne respecte pas
                        la réglementation en vigueur.
                      </p>
                      <p className="text-sm mt-4">
                        Consultez aussi nos{" "}
                        <Link to="/mentions-legales" className="text-primary hover:text-primary/80 transition-colors underline">
                          mentions légales
                        </Link>{" "}
                        pour plus d'informations sur l'éditeur du site.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.45 }}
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

export default PolitiqueCookies;
