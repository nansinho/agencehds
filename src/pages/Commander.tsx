import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import Breadcrumb from "@/components/Breadcrumb";
import { OfferCard } from "@/components/order/OfferCard";
import { OrderForm } from "@/components/order/OrderForm";
import { PriceSummary } from "@/components/order/PriceSummary";
import { ScalableConfigurator } from "@/components/order/ScalableConfigurator";
import { offers, type Offer } from "@/data/offers";
import { additionalOptions } from "@/data/additionalOptions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Globe, Calendar } from "lucide-react";

const Commander = () => {
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [scalablePrice, setScalablePrice] = useState<number>(0);
  const [scalableMonthlyPrice, setScalableMonthlyPrice] = useState<number>(0);
  const [scalableFeatures, setScalableFeatures] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<"IA" | "WordPress" | "Réservation">("IA");

  const offersByCategory = {
    IA: offers.filter(offer => offer.category === "IA"),
    WordPress: offers.filter(offer => offer.category === "WordPress"),
    Réservation: offers.filter(offer => offer.category === "Réservation"),
  };

  const handleScalablePriceChange = (totalPrice: number, totalMonthlyPrice: number, selectedFeatures: string[]) => {
    setScalablePrice(totalPrice);
    setScalableMonthlyPrice(totalMonthlyPrice);
    setScalableFeatures(selectedFeatures);
  };

  const calculateTotal = () => {
    if (!selectedOffer) return { setup: 0, monthly: 0, firstPayment: 0 };
    
    // For scalable offers, use the scalable price
    const isScalable = selectedOffer.id.includes("_scalable");
    const setupPrice = isScalable ? scalablePrice : selectedOffer.setupPrice;
    const monthlyPrice = isScalable ? scalableMonthlyPrice : selectedOffer.monthlyPrice;
    
    return {
      setup: setupPrice,
      monthly: monthlyPrice,
      firstPayment: setupPrice + monthlyPrice
    };
  };

  const pricing = calculateTotal();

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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {offersByCategory.IA.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      isSelected={selectedOffer?.id === offer.id}
                      onSelect={() => {
                        setSelectedOffer(offer);
                        setScalablePrice(offer.setupPrice);
                      }}
                    />
                  ))}
                </div>
                
                {/* Scalable Configurator */}
                {selectedOffer && (selectedOffer.id === "vitrine_ia_scalable" || selectedOffer.id === "ecommerce_ia_scalable") && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                  >
                    <ScalableConfigurator
                      offerType={selectedOffer.id === "vitrine_ia_scalable" ? "vitrine" : "ecommerce"}
                      basePrice={selectedOffer.setupPrice}
                      baseMonthlyPrice={selectedOffer.id === "ecommerce_ia_scalable" ? 50 : 0}
                      onPriceChange={handleScalablePriceChange}
                    />
                  </motion.div>
                )}
              </TabsContent>

              <TabsContent value="WordPress" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {offersByCategory.WordPress.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      isSelected={selectedOffer?.id === offer.id}
                      onSelect={() => {
                        setSelectedOffer(offer);
                        setScalablePrice(offer.setupPrice);
                      }}
                    />
                  ))}
                </div>
                
                {/* Scalable Configurator for WordPress */}
                {selectedOffer && selectedOffer.id.includes("wordpress") && selectedOffer.id.includes("_scalable") && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                  >
                    <ScalableConfigurator
                      offerType={
                        selectedOffer.id === "wordpress_onepage_scalable" ? "wordpress_onepage" :
                        selectedOffer.id === "wordpress_vitrine_scalable" ? "wordpress_vitrine" :
                        "wordpress_ecommerce"
                      }
                      basePrice={selectedOffer.setupPrice}
                      baseMonthlyPrice={selectedOffer.monthlyPrice}
                      onPriceChange={handleScalablePriceChange}
                    />
                  </motion.div>
                )}
              </TabsContent>

              <TabsContent value="Réservation" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {offersByCategory.Réservation.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      isSelected={selectedOffer?.id === offer.id}
                      onSelect={() => setSelectedOffer(offer)}
                    />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>


          {/* Price Summary & Order Form */}
          {selectedOffer && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-2"
              >
                <h2 className="text-2xl font-bold text-white mb-6">2. Vos informations</h2>
                <OrderForm
                  selectedOffer={selectedOffer}
                  selectedOptions={selectedOptions}
                  pricing={pricing}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <PriceSummary
                  selectedOffer={selectedOffer}
                  selectedOptions={[]}
                  additionalOptions={additionalOptions}
                  pricing={pricing}
                />
              </motion.div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Commander;