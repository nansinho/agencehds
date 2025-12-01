import { Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "PDG chez TechStart",
      image: "👩‍💼",
      rating: 5,
      text: "L'Agence HDS a complètement transformé notre présence en ligne. Leur approche créative et leur expertise technique sont inégalées. Hautement recommandé !",
    },
    {
      name: "Michael Chen",
      role: "Fondateur de GrowthLab",
      image: "👨‍💼",
      rating: 5,
      text: "Travailler avec l'Agence HDS a été un plaisir absolu. Ils ont livré au-delà de nos attentes et les résultats parlent d'eux-mêmes.",
    },
    {
      name: "Emily Rodriguez",
      role: "Directrice Marketing",
      image: "👩",
      rating: 5,
      text: "L'équipe de l'Agence HDS est professionnelle, créative et livre toujours à temps. Notre nouveau site web a considérablement amélioré nos taux de conversion.",
    },
  ];

  return (
    <section className="py-32 section-dark">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            TÉMOIGNAGES
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mt-4 leading-tight">
            Ce Que Les Gens <span className="text-gradient font-extrabold">Disent</span> De Nous
          </h2>
          <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
            Ne prenez pas seulement notre parole - écoutez ce que nos clients disent de leur expérience avec nous.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-[1400px] mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-8 space-y-6 bg-gradient-to-br from-navy-dark to-navy-medium border-primary/20 hover:border-primary/50 h-full relative overflow-hidden group">
                {/* Gradient overlay effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 space-y-6">
                  {/* Stars at top */}
                  <div className="flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                      >
                        <Star className="text-primary fill-primary drop-shadow-[0_0_8px_rgba(13,212,199,0.5)]" size={20} />
                      </motion.div>
                    ))}
                  </div>

                  {/* Testimonial text */}
                  <p className="text-gray-300 leading-relaxed text-base italic">"{testimonial.text}"</p>

                  {/* Author info */}
                  <div className="flex items-center gap-4 pt-4 border-t border-primary/20">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-2xl ring-2 ring-primary/30">
                      {testimonial.image}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg">{testimonial.name}</h4>
                      <p className="text-sm text-primary">{testimonial.role}</p>
                    </div>
                  </div>
                </div>

                {/* Decorative corner accent */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-colors"></div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
