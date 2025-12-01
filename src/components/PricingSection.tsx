import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Sparkles, Globe, Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { OfferSelectionDialog } from "./order/OfferSelectionDialog";

const PricingSection = () => {
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Charger les offres featured depuis la base de données
  const { data: featuredOffers = [] } = useQuery({
    queryKey: ["featured-offers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("offers")
        .select("*")
        .eq("is_active", true)
        .eq("recommended", true)
        .order("display_order")
        .limit(6);
      
      if (error) throw error;
      
      // Transformer les données pour correspondre au format attendu
      return data?.map((offer) => ({
        id: offer.id,
        name: offer.name,
        description: offer.description,
        category: offer.category,
        setupPrice: offer.setup_price,
        monthlyPrice: offer.monthly_price,
        features: offer.features as string[],
      })) || [];
    },
  });

  const handleOfferClick = (offer: any) => {
    setSelectedOffer(offer);
    setDialogOpen(true);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "IA":
        return <Sparkles className="w-4 h-4" />;
      case "WordPress":
        return <Globe className="w-4 h-4" />;
      case "Réservation":
        return <Calendar className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "IA":
        return "bg-primary/20 text-primary border-primary/50";
      case "WordPress":
        return "bg-blue-500/20 text-blue-300 border-blue-500/50";
      case "Réservation":
        return "bg-orange-500/20 text-orange-300 border-orange-500/50";
      default:
        return "";
    }
  };

  return (
    <section className="py-32 section-dark">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            NOS OFFRES
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mt-4 leading-tight">
            Des Solutions <span className="text-gradient font-extrabold">Sur-Mesure</span>
          </h2>
          <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
            Découvrez nos meilleures offres par catégorie. Chaque solution est personnalisable selon vos besoins.
          </p>
        </div>

        {/* Featured Offers Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-[1400px] mx-auto mb-12">
          {featuredOffers.map((offer, index) => (
            <motion.div
              key={offer.id}
              whileHover={{ y: -10, scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-8 space-y-6 bg-navy-medium border-primary shadow-xl shadow-primary/20 h-full flex flex-col">
                <div>
                  <Badge 
                    className={`${getCategoryColor(offer.category)} backdrop-blur-sm flex items-center gap-1.5 w-fit mb-3`}
                  >
                    {getCategoryIcon(offer.category)}
                    {offer.category}
                  </Badge>
                  <h3 className="text-2xl font-bold text-white">{offer.name}</h3>
                  <p className="text-gray-400 text-sm mt-2">{offer.description}</p>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-white">{offer.setupPrice}€</span>
                    <span className="text-gray-400 text-sm">installation</span>
                  </div>
                  <div className="text-gray-400 text-sm">
                    puis <span className="text-primary font-semibold">{offer.monthlyPrice}€/mois</span>
                  </div>
                </div>

                <ul className="space-y-3 flex-grow">
                  {offer.features.slice(0, 5).map((feature, featureIndex) => (
                    <motion.li 
                      key={featureIndex} 
                      className="flex items-start gap-3"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: featureIndex * 0.1 }}
                    >
                      <Check className="text-primary mt-0.5 flex-shrink-0" size={20} />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </motion.li>
                  ))}
                  {offer.features.length > 5 && (
                    <li className="text-gray-500 text-sm italic">
                      + {offer.features.length - 5} autres fonctionnalités...
                    </li>
                  )}
                </ul>

                <Button 
                  className="w-full bg-gradient-to-r from-primary to-teal-400 hover:from-primary/90 hover:to-teal-400/90 text-white font-semibold shadow-lg group"
                  size="lg"
                  onClick={() => handleOfferClick(offer)}
                >
                  Choisir cette offre
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CTA to see all offers */}
        <div className="text-center">
          <Link to="/commander">
            <Button 
              size="lg" 
              className="bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white text-lg px-12 py-6"
            >
              Voir toutes nos offres
            </Button>
          </Link>
          <p className="text-gray-400 text-sm mt-4">
            Explorez toutes nos solutions personnalisables : IA, WordPress, Réservation et plus
          </p>
        </div>
      </div>

      <OfferSelectionDialog
        offer={selectedOffer}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </section>
  );
};

export default PricingSection;
