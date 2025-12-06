import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { Card } from "@/components/ui/card";

interface TestimonialsCarouselProps {
  cityName: string;
}

const TestimonialsCarousel = ({ cityName }: TestimonialsCarouselProps) => {
  const testimonials = [
    {
      name: "Marie Dupont",
      role: "Gérante",
      company: "Boutique Provence",
      content: "L'équipe HDS a transformé notre présence en ligne. Notre e-commerce génère maintenant 40% de notre chiffre d'affaires. Un vrai partenaire de confiance !",
      rating: 5,
      avatar: "MD",
    },
    {
      name: "Thomas Martin",
      role: "Directeur",
      company: "Cabinet TM Conseil",
      content: "Professionnalisme exemplaire du début à la fin. Le site est exactement ce que nous voulions, livré dans les délais et le support est toujours réactif.",
      rating: 5,
      avatar: "TM",
    },
    {
      name: "Sophie Laurent",
      role: "Fondatrice",
      company: "Atelier SL Design",
      content: "Je recommande HDS à 100%. Ils ont compris notre vision artistique et l'ont traduite en un site web magnifique qui attire de nouveaux clients chaque jour.",
      rating: 5,
      avatar: "SL",
    },
  ];

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
            Témoignages
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Ce Que Disent Nos <span className="text-gradient">Clients</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Des entreprises de {cityName} et alentours nous font confiance pour leur transformation digitale
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-card border-border p-8 h-full relative">
                {/* Quote icon */}
                <div className="absolute top-6 right-6 text-primary/10">
                  <Quote className="w-12 h-12" />
                </div>

                {/* Rating */}
                <div className="flex gap-1 mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>

                {/* Content */}
                <p className="text-muted-foreground mb-8 leading-relaxed text-lg italic">
                  "{testimonial.content}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-4 pt-6 border-t border-border">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-lg font-bold text-primary">{testimonial.avatar}</span>
                  </div>
                  <div>
                    <div className="font-bold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}, {testimonial.company}</div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsCarousel;
