import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Play } from "lucide-react";
import logoLovable from "@/assets/logo-lovable.svg";
import logoWoocommerce from "@/assets/logo-woocommerce.svg";
import logoGoogleAnalytics from "@/assets/logo-google-analytics.svg";
import logoHostinger from "@/assets/logo-hostinger.svg";
import logoLitespeed from "@/assets/logo-litespeed.svg";
import logoSupabase from "@/assets/logo-supabase.svg";
import logoWordpress from "@/assets/logo-wordpress.svg";
import heroTeamImage from "@/assets/hero-team.webp";
import { getExperienceNumber } from "@/utils/experienceCalculator";

const HeroSection = () => {
  const [videoLoaded, setVideoLoaded] = useState(false);
  
  const clients = [
    { name: "Lovable", logo: logoLovable },
    { name: "WooCommerce", logo: logoWoocommerce },
    { name: "Google Analytics", logo: logoGoogleAnalytics },
    { name: "Hostinger", logo: logoHostinger },
    { name: "LiteSpeed", logo: logoLitespeed },
    { name: "Supabase", logo: logoSupabase },
    { name: "WordPress", logo: logoWordpress },
  ];

  return (
    <section 
      id="home" 
      className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden"
      aria-label="Section principale - Agence Digitale HDS"
    >
      {/* Gradient Background with Animation */}
      <div className="absolute inset-0 bg-navy-dark"></div>
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-primary/20"
        animate={{
          backgroundPosition: ["0% 0%", "100% 100%"],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: "reverse",
        }}
      ></motion.div>

      {/* Animated Particles - Reduced for performance */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-[1400px] mx-auto">
          {/* Top Section with Title and Stats */}
          <motion.div
            className="mb-16"
            initial={{
              opacity: 0,
              y: 30,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
            }}
          >
            <div className="flex items-start justify-between gap-8 flex-wrap">
              {/* Left: Title */}
              <div className="flex-1 min-w-[300px] space-y-8">
                <motion.h1
                  className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] text-white tracking-tight"
                  initial={{
                    opacity: 0,
                    x: -30,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2,
                  }}
                >
                  Agence Digitale <span className="text-gradient font-extrabold">HDS</span>
                  <br />
                  <span className="font-light">Aix-en-Provence</span>
                </motion.h1>
              </div>

              {/* Right: Description + Stats */}
              <motion.div
                className="space-y-6 max-w-md"
                initial={{
                  opacity: 0,
                  x: 30,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  duration: 0.8,
                  delay: 0.4,
                }}
              >
                <p className="text-gray-400 text-base leading-relaxed">
                  Nous créons des sites web intelligents et innovants propulsés par l'intelligence artificielle pour transformer votre présence digitale.
                </p>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-6">
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.5,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    transition={{
                      duration: 0.5,
                      delay: 0.6,
                    }}
                  >
                    <div className="text-3xl font-bold text-white mb-1">{getExperienceNumber()}</div>
                    <div className="text-gray-400 text-xs leading-tight">
                      Années
                      <br />
                      d'Expérience
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.5,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    transition={{
                      duration: 0.5,
                      delay: 0.7,
                    }}
                  >
                    <div className="text-3xl font-bold text-white mb-1">55K +</div>
                    <div className="text-gray-400 text-xs leading-tight">
                      Projets
                      <br />
                      Réalisés
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.5,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    transition={{
                      duration: 0.5,
                      delay: 0.8,
                    }}
                  >
                    <div className="text-3xl font-bold text-white mb-1">100 +</div>
                    <div className="text-gray-400 text-xs leading-tight">
                      Entreprises
                      <br />
                      Partenaires
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Hero Video - Lazy loaded with facade */}
          <motion.div
            className="relative max-w-5xl mx-auto"
            initial={{
              opacity: 0,
              y: 50,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              delay: 0.5,
            }}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[250px] sm:h-[350px] md:h-[450px] lg:h-[550px] xl:h-[600px] group">
              {!videoLoaded ? (
                <>
                  {/* Video Thumbnail Facade */}
                  <img
                    src={heroTeamImage}
                    alt="Équipe de l'Agence HDS - Experts en développement web et intelligence artificielle à Aix-en-Provence"
                    className="w-full h-full object-cover"
                    loading="eager"
                    fetchPriority="high"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 via-navy-dark/40 to-transparent"></div>
                  <button
                    onClick={() => setVideoLoaded(true)}
                    className="absolute inset-0 flex items-center justify-center transition-all"
                    aria-label="Lire la vidéo de présentation"
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
                      <div className="relative w-20 h-20 bg-primary rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/90 transition-all shadow-2xl">
                        <Play className="w-8 h-8 text-white ml-1" fill="currentColor" />
                      </div>
                    </div>
                  </button>
                </>
              ) : (
                /* YouTube Video Embed - Loaded on demand */
                <iframe
                  src="https://www.youtube.com/embed/HVedbgaF6Zc?autoplay=1&mute=1&loop=1&playlist=HVedbgaF6Zc&controls=0&modestbranding=1"
                  title="Vidéo de présentation de l'équipe HDS"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </motion.div>

          {/* Logo Carousel */}
          <motion.div
            className="mt-20 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            role="region"
            aria-label="Logos de nos partenaires technologiques"
          >
            <div className="relative">
              <div className="flex animate-scroll">
                {/* Premier ensemble de logos */}
                {clients.map((client, index) => (
                  <div
                    key={`first-${index}`}
                    className="flex items-center justify-center px-8 h-20 min-w-[200px]"
                  >
                  <img
                    src={client.logo}
                    alt={`Logo ${client.name} - Technologie partenaire utilisée par Agence HDS pour le développement web`}
                    className="max-h-12 max-w-full object-contain"
                    loading="lazy"
                    decoding="async"
                    style={{ filter: 'brightness(0) invert(1)' }}
                  />
                  </div>
                ))}
                {/* Duplication pour boucle infinie */}
                {clients.map((client, index) => (
                  <div
                    key={`second-${index}`}
                    className="flex items-center justify-center px-8 h-20 min-w-[200px]"
                  >
                  <img
                    src={client.logo}
                    alt={`Logo ${client.name} - Technologie partenaire utilisée par Agence HDS pour le développement web`}
                    className="max-h-12 max-w-full object-contain"
                    loading="lazy"
                    style={{ filter: 'brightness(0) invert(1)' }}
                  />
                  </div>
                ))}
                {/* Troisième duplication pour fluidité */}
                {clients.map((client, index) => (
                  <div
                    key={`third-${index}`}
                    className="flex items-center justify-center px-8 h-20 min-w-[200px]"
                  >
                  <img
                    src={client.logo}
                    alt={`Logo ${client.name} - Technologie partenaire utilisée par Agence HDS pour le développement web`}
                    className="max-h-12 max-w-full object-contain"
                    loading="lazy"
                    style={{ filter: 'brightness(0) invert(1)' }}
                  />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }
        
        .animate-scroll {
          animation: scroll 20s linear infinite;
        }
        
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
};
export default HeroSection;
