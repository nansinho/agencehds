"use client"

import { motion } from "framer-motion"
import { Play } from "lucide-react"
import { useState } from "react"
import Image from "next/image"

const stats = [
  { value: "10+", label: "Annees\nd'Experience" },
  { value: "55K+", label: "Projets\nRealises" },
  { value: "100+", label: "Entreprises\nPartenaires" },
]

const techLogos = [
  "WordPress", "WooCommerce", "React", "Next.js", "Supabase", "PostgreSQL", "Tailwind"
]

export function HeroSection() {
  const [videoLoaded, setVideoLoaded] = useState(false)

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden"
      aria-label="Section principale - Agence Digitale HDS"
    >
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-navy-dark" />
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
      />

      {/* Animated Particles */}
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
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-start justify-between gap-8 flex-wrap">
              {/* Left: Title */}
              <div className="flex-1 min-w-[300px] space-y-8">
                <motion.h1
                  className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] text-white tracking-tight"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  Agence Digitale <span className="text-gradient font-extrabold">HDS</span>
                  <br />
                  <span className="font-light">Aix-en-Provence</span>
                </motion.h1>
              </div>

              {/* Right: Description + Stats */}
              <motion.div
                className="space-y-6 max-w-md"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                <p className="text-gray-400 text-base leading-relaxed">
                  Nous creons des sites web intelligents et innovants propulses par l&apos;intelligence artificielle pour transformer votre presence digitale.
                </p>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-6">
                  {stats.map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                    >
                      <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                      <div className="text-gray-400 text-xs leading-tight whitespace-pre-line">
                        {stat.label}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Hero Video/Image */}
          <motion.div
            className="relative max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[250px] sm:h-[350px] md:h-[450px] lg:h-[550px] xl:h-[600px] group bg-navy-medium">
              {!videoLoaded ? (
                <>
                  {/* Placeholder with gradient */}
                  <div className="w-full h-full bg-gradient-to-br from-navy-medium to-navy-dark flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <div className="w-32 h-32 mx-auto rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-6xl font-bold text-primary">H</span>
                      </div>
                      <p className="text-gray-400">Agence HDS - Experts Web & IA</p>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 via-navy-dark/40 to-transparent" />
                  <button
                    onClick={() => setVideoLoaded(true)}
                    className="absolute inset-0 flex items-center justify-center transition-all"
                    aria-label="Lire la video de presentation"
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse" />
                      <div className="relative w-20 h-20 bg-primary rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/90 transition-all shadow-2xl">
                        <Play className="w-8 h-8 text-white ml-1" fill="currentColor" />
                      </div>
                    </div>
                  </button>
                </>
              ) : (
                <iframe
                  src="https://www.youtube.com/embed/HVedbgaF6Zc?autoplay=1&mute=1&loop=1&playlist=HVedbgaF6Zc&controls=0&modestbranding=1"
                  title="Video de presentation de l'equipe HDS"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </motion.div>

          {/* Tech Logos */}
          <motion.div
            className="mt-20 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
          >
            <div className="flex justify-center flex-wrap gap-8">
              {techLogos.map((tech) => (
                <div
                  key={tech}
                  className="px-6 py-3 rounded-lg bg-navy-medium/50 border border-navy-light text-gray-400 text-sm font-medium"
                >
                  {tech}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
