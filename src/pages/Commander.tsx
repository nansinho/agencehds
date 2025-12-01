import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import Breadcrumb from "@/components/Breadcrumb";
import { OfferCard } from "@/components/order/OfferCard";
import { OfferSelectionDialog } from "@/components/order/OfferSelectionDialog";
import { offers, type Offer } from "@/data/offers";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Globe, Calendar } from "lucide-react";

const Commander = () => {
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<"IA" | "WordPress" | "Réservation">("IA");

  const handleOfferClick = (offer: Offer) => {
    setSelectedOffer(offer);
    setDialogOpen(true);
  };

  const offersByCategory = {
    IA: offers.filter(offer => offer.category === "IA"),
    WordPress: offers.filter(offer => offer.category === "WordPress"),
    Réservation: offers.filter(offer => offer.category === "Réservation"),
  };

  return (
    <div className="min-h-screen bg-navy-dark">
      <UniversalSEO 
        title="Commander un Site Web | Configurateur en Ligne | Agence HDS"
        description="Configurez votre site web sur mesure avec notre outil en ligne. Choisissez vos fonctionnalités et obtenez un devis instantané."
      />
      <StructuredData type="organization" />
      <Header />
      <Breadcrumb />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-4">
              Créez votre <span className="text-gradient">Site Web IA</span>
            </h1>
            <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
              Sélectionnez l'offre qui correspond à vos besoins et personnalisez-la avec nos options additionnelles
            </p>
          </motion.div>

          {/* Offers Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-white mb-6">1. Choisissez votre offre</h2>
            
            <Tabs 
              value={activeCategory} 
              onValueChange={(value) => setActiveCategory(value as "IA" | "WordPress" | "Réservation")}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-3 mb-8 max-w-3xl mx-auto">
                <TabsTrigger value="IA" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Solutions IA
                </TabsTrigger>
                <TabsTrigger value="WordPress" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  WordPress / WooCommerce
                </TabsTrigger>
                <TabsTrigger value="Réservation" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Réservation
                </TabsTrigger>
              </TabsList>

              <TabsContent value="IA" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {offersByCategory.IA.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      isSelected={false}
                      onSelect={() => handleOfferClick(offer)}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="WordPress" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {offersByCategory.WordPress.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      isSelected={false}
                      onSelect={() => handleOfferClick(offer)}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="Réservation" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {offersByCategory.Réservation.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      isSelected={false}
                      onSelect={() => handleOfferClick(offer)}
                    />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>

          {/* Offer Selection Dialog */}
          <OfferSelectionDialog
            offer={selectedOffer}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
          />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Commander;