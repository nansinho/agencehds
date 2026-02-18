import { motion } from "framer-motion";
import { Heart, Sparkles, TrendingUp, Target, Lightbulb, Eye, Users, Rocket, Shield } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import { pageSeo } from "@/lib/seo-config";
import Breadcrumb from "@/components/Breadcrumb";
import PageHero from "@/components/PageHero";
import { Card, CardContent } from "@/components/ui/card";
import founderWithMotherImg from "@/assets/founder-with-mother.jpg";
import motherNote1Img from "@/assets/mother-note-1.jpg";
import motherNote2Img from "@/assets/mother-note-2.jpg";
import { getExperienceNumber, getExperienceText } from "@/utils/experienceCalculator";

const About = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <>
      <UniversalSEO
        title={pageSeo['/a-propos'].title}
        description={pageSeo['/a-propos'].description}
        keywords={pageSeo['/a-propos'].keywords}
      />
      <StructuredData type="organization" />
      <div className="min-h-screen bg-white">
        <Header />
        <Breadcrumb />

      <PageHero
        title={{ white: "Cette Entreprise,", gradient: "C'est Ma Vie" }}
        subtitle="Du Geek passionné de Call of Duty 2 à l'entrepreneur digital, l'histoire d'une passion devenue réalité"
        icon={<Heart className="w-16 h-16 text-primary" />}
      />

      {/* Origines Section - COD2 & Geek */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-5xl mx-auto"
          >
            <motion.div variants={itemVariants} className="text-center mb-16">
              <div className="inline-block mb-4">
                <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="text-primary font-semibold">Les Origines</span>
                </div>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-navy-dark mb-6">
                Tout a Commencé avec <span className="text-gradient">Call of Duty 2</span>
              </h2>
              <p className="text-gray-600 text-lg max-w-3xl mx-auto">
                Ma passion pour l'informatique n'est pas née dans une salle de classe, mais devant un écran, 
                manette en main, à explorer les possibilités infinies du digital.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="mb-12">
              <Card className="overflow-hidden border-gray-200 shadow-xl">
                <CardContent className="p-0">
                  <div className="grid md:grid-cols-2 gap-0">
                    {/* Video */}
                    <div className="relative aspect-video md:aspect-auto">
                      <iframe
                        className="w-full h-full min-h-[300px]"
                        src="https://www.youtube.com/embed/Jc4K8rmE0yA"
                        title="La preuve de mon côté Geek"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    {/* Content */}
                    <div className="p-8 md:p-12 flex flex-col justify-center bg-gradient-to-br from-white to-gray-50">
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-2xl md:text-3xl font-bold text-navy-dark mb-4">
                            Un Geek Assumé 🎮
                          </h3>
                          <p className="text-gray-700 leading-relaxed mb-4">
                            À force de passer des heures sur Call of Duty 2, j'ai développé bien plus qu'un simple 
                            talent de joueur. J'ai découvert ma passion pour la technologie, les serveurs, 
                            le développement web et tout l'écosystème digital.
                          </p>
                          <p className="text-gray-700 leading-relaxed">
                            Cette vidéo est la preuve que oui, j'étais (et je suis toujours) un vrai Geek ! 
                            Et c'est cette passion débordante qui m'a conduit à créer HDS.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Fondation Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-5xl mx-auto"
          >
            <motion.div variants={itemVariants} className="text-center mb-16">
              <div className="inline-block mb-4">
                <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="text-primary font-semibold">Depuis 2015</span>
                </div>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-navy-dark mb-6">
                L'Histoire de HDS
              </h2>
              <p className="text-gray-600 text-lg max-w-3xl mx-auto">
                Une aventure entrepreneuriale née d'une passion pour le digital et nourrie par un soutien familial exceptionnel
              </p>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="overflow-hidden border-gray-200 shadow-xl">
                <CardContent className="p-0">
                  <div className="grid md:grid-cols-2 gap-0">
                    {/* Image */}
                    <div className="relative h-[400px] md:h-auto">
                      <img
                        src={founderWithMotherImg}
                        alt="Nans Harua, fondateur de l'Agence HDS, avec sa mère - L'inspiration derrière la création de l'agence"
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/50 to-transparent" />
                    </div>

                    {/* Content */}
                    <div className="p-8 md:p-12 flex flex-col justify-center bg-gradient-to-br from-white to-gray-50">
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-2xl md:text-3xl font-bold text-navy-dark mb-4">
                            Une Création en 2015
                          </h3>
                          <p className="text-gray-700 leading-relaxed">
                            HDS a vu le jour en 2015, fruit d'une passion pour le développement web et d'une volonté 
                            de créer des solutions digitales innovantes et sur mesure.
                          </p>
                        </div>

                        <div className="bg-primary/10 p-6 rounded-xl border border-primary/20">
                          <p className="text-gray-800 leading-relaxed italic">
                            "Ma mère m'a soutenu comme une folle pour créer ma petite entreprise. Son départ en août 2024 
                            a marqué à jamais mon cœur, mais son soutien continue de m'inspirer chaque jour."
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-navy-dark">{getExperienceText()}</div>
                            <div className="text-sm text-gray-600">d'expertise et de passion</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Messages de Maman Section */}
      <section className="py-20 bg-gradient-to-br from-navy-dark via-navy-medium to-navy-dark">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-5xl mx-auto"
          >
            <motion.div variants={itemVariants} className="text-center mb-16">
              <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
                Les Mots qui Restent
              </h2>
              <p className="text-gray-300 text-lg max-w-3xl mx-auto">
                Des messages précieux qui continuent de guider mon chemin
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8">
              <motion.div variants={itemVariants}>
                <Card className="overflow-hidden bg-white border-primary/30 shadow-2xl hover:shadow-primary/20 transition-all duration-500 group">
                  <CardContent className="p-0">
                    <div className="relative h-[350px] overflow-hidden">
                      <motion.img
                        src={motherNote1Img}
                        alt="Message d'encouragement de la mère de Nans Harua - Inspiration Agence HDS"
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.5 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                    <div className="p-6 bg-gradient-to-br from-white to-gray-50">
                      <p className="text-gray-700 italic leading-relaxed">
                        "Un grand MERCI encore !! Je t'aime très fort. J'espère que tout va aller pour toi, les amours."
                      </p>
                      <div className="mt-4 text-sm text-primary font-semibold">— Maman</div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Card className="overflow-hidden bg-white border-primary/30 shadow-2xl hover:shadow-primary/20 transition-all duration-500 group">
                  <CardContent className="p-0">
                    <div className="relative h-[350px] overflow-hidden">
                      <motion.img
                        src={motherNote2Img}
                        alt="Mot de soutien maternel - L'histoire derrière Agence HDS"
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.5 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                    <div className="p-6 bg-gradient-to-br from-white to-gray-50">
                      <p className="text-gray-700 italic leading-relaxed">
                        "Le travail, je te souhaite que des bonheur. Bisous Maman."
                      </p>
                      <div className="mt-4 text-sm text-primary font-semibold">— Maman</div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Partenaires & Remerciements Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-5xl mx-auto"
          >
            <motion.div variants={itemVariants} className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold text-navy-dark mb-6">
                Merci à Ceux qui Ont Cru en Nous
              </h2>
              <p className="text-gray-600 text-lg max-w-3xl mx-auto leading-relaxed">
                Sans certaines entreprises et partenaires, HDS n'aurait pas pu évoluer et atteindre le niveau 
                qu'elle a aujourd'hui. Un immense merci à ceux qui nous ont fait confiance.
              </p>
            </motion.div>

            <motion.div variants={itemVariants}>
              <div className="grid md:grid-cols-2 gap-8">
                {/* Neuralia */}
                <a 
                  href="https://neuralia.life/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group"
                >
                  <Card className="overflow-hidden border-navy-dark/20 shadow-xl hover:shadow-2xl hover:border-primary/50 transition-all duration-500 bg-navy-dark">
                    <CardContent className="p-8 text-center">
                      <div className="mb-6 flex justify-center">
                        <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border-2 border-primary/30">
                          <TrendingUp className="w-12 h-12 text-primary" />
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors">
                        Neuralia
                      </h3>
                      <p className="text-gray-300 leading-relaxed">
                        Un partenaire clé qui a permis à HDS de développer son expertise et d'évoluer dans 
                        des projets innovants et ambitieux.
                      </p>
                    </CardContent>
                  </Card>
                </a>

                {/* Aiako */}
                <a 
                  href="https://aiako.fr/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group"
                >
                  <Card className="overflow-hidden border-navy-dark/20 shadow-xl hover:shadow-2xl hover:border-primary/50 transition-all duration-500 bg-navy-dark">
                    <CardContent className="p-8 text-center">
                      <div className="mb-6 flex justify-center">
                        <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border-2 border-primary/30">
                          <TrendingUp className="w-12 h-12 text-primary" />
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors">
                        Aiako
                      </h3>
                      <p className="text-gray-300 leading-relaxed">
                        Merci à Aiako pour leur confiance et leur collaboration, qui ont été déterminantes 
                        dans la croissance de notre entreprise.
                      </p>
                    </CardContent>
                  </Card>
                </a>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Valeurs & Mission Section */}
      <section className="py-20 bg-gradient-to-br from-navy-dark via-navy-medium to-navy-dark relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-primary/20" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-6xl mx-auto"
          >
            <motion.div variants={itemVariants} className="text-center mb-16">
              <div className="inline-block mb-4">
                <div className="flex items-center gap-2 bg-primary/20 px-4 py-2 rounded-full border border-primary/30">
                  <Target className="w-5 h-5 text-primary" />
                  <span className="text-primary font-semibold">Nos Valeurs</span>
                </div>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
                Ce qui Nous <span className="text-gradient">Définit</span>
              </h2>
              <p className="text-gray-300 text-lg max-w-3xl mx-auto">
                Des valeurs fortes qui guident chacune de nos actions et nourrissent notre engagement envers l'excellence
              </p>
            </motion.div>

            <motion.div 
              variants={containerVariants}
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {/* Excellence */}
              <motion.div variants={itemVariants}>
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:border-primary/30 transition-all duration-300 h-full group hover:scale-105">
                  <CardContent className="p-8 text-center">
                    <div className="mb-6 flex justify-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <Target className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">Excellence</h3>
                    <p className="text-gray-300 leading-relaxed">
                      Nous visons la perfection dans chaque ligne de code, chaque design, chaque interaction. L'excellence n'est pas un objectif, c'est notre standard.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Innovation */}
              <motion.div variants={itemVariants}>
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:border-primary/30 transition-all duration-300 h-full group hover:scale-105">
                  <CardContent className="p-8 text-center">
                    <div className="mb-6 flex justify-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <Lightbulb className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">Innovation</h3>
                    <p className="text-gray-300 leading-relaxed">
                      L'intégration de l'IA et des technologies de pointe nous permet de créer des solutions digitales toujours plus performantes et innovantes.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Passion */}
              <motion.div variants={itemVariants}>
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:border-primary/30 transition-all duration-300 h-full group hover:scale-105">
                  <CardContent className="p-8 text-center">
                    <div className="mb-6 flex justify-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <Heart className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">Passion</h3>
                    <p className="text-gray-300 leading-relaxed">
                      Du joueur passionné au développeur dévoué, notre amour pour la technologie anime chaque projet et inspire notre travail quotidien.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Transparence */}
              <motion.div variants={itemVariants}>
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:border-primary/30 transition-all duration-300 h-full group hover:scale-105">
                  <CardContent className="p-8 text-center">
                    <div className="mb-6 flex justify-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <Eye className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">Transparence</h3>
                    <p className="text-gray-300 leading-relaxed">
                      Communication claire, honnêteté totale et relation de confiance : nous croyons en une collaboration transparente avec nos clients.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Accompagnement */}
              <motion.div variants={itemVariants}>
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:border-primary/30 transition-all duration-300 h-full group hover:scale-105">
                  <CardContent className="p-8 text-center">
                    <div className="mb-6 flex justify-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <Users className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">Accompagnement</h3>
                    <p className="text-gray-300 leading-relaxed">
                      Nous sommes à vos côtés à chaque étape, de la conception à la maintenance, pour garantir le succès de votre projet digital.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Performance */}
              <motion.div variants={itemVariants}>
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:border-primary/30 transition-all duration-300 h-full group hover:scale-105">
                  <CardContent className="p-8 text-center">
                    <div className="mb-6 flex justify-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <Rocket className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">Performance</h3>
                    <p className="text-gray-300 leading-relaxed">
                      Vitesse, optimisation et efficacité : nos solutions sont conçues pour offrir les meilleures performances et une expérience utilisateur exceptionnelle.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>

            {/* Mission Statement */}
            <motion.div variants={itemVariants} className="mt-16">
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 backdrop-blur-sm border-primary/30 shadow-2xl">
                <CardContent className="p-8 md:p-12">
                  <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                    <div className="flex-shrink-0">
                      <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg">
                        <Shield className="w-10 h-10 text-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">Notre Mission</h3>
                      <p className="text-gray-200 text-lg leading-relaxed">
                        Transformer les idées en solutions digitales performantes et sur mesure, en combinant expertise technique, 
                        innovation constante et un accompagnement personnalisé pour faire de chaque projet une réussite.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div variants={itemVariants}>
              <h2 className="text-3xl md:text-5xl font-bold text-navy-dark mb-8">
                Plus qu'une Entreprise, une <span className="text-gradient">Passion</span>
              </h2>
              <p className="text-gray-700 text-lg leading-relaxed mb-8">
                Chaque projet que nous réalisons porte en lui cette histoire, ce dévouement et cet amour du travail bien fait. 
                HDS n'est pas qu'une simple agence digitale, c'est le fruit d'un rêve soutenu, d'une passion nourrie et 
                d'un engagement total envers l'excellence.
              </p>
              <p className="text-gray-700 text-lg leading-relaxed">
                Aujourd'hui, nous continuons à grandir, à innover et à accompagner nos clients avec la même détermination 
                et le même cœur qui ont fait naître cette aventure il y a {getExperienceText()}.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-12">
              <div className="inline-flex items-center gap-4 bg-gradient-to-r from-primary/10 to-primary/5 px-8 py-4 rounded-full border border-primary/20">
                <Heart className="w-6 h-6 text-primary" />
                <span className="text-navy-dark font-semibold text-lg">
                  Avec amour et détermination depuis 2015
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

        <Footer />
      </div>
    </>
  );
};

export default About;
