import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { scalableFeatures, type ScalableFeature } from "@/data/scalableFeatures";

interface ScalableConfiguratorProps {
  offerType: "vitrine" | "ecommerce" | "wordpress_onepage" | "wordpress_vitrine" | "wordpress_ecommerce";
  basePrice: number;
  baseMonthlyPrice: number;
  onPriceChange: (totalPrice: number, totalMonthlyPrice: number, selectedFeatures: string[]) => void;
}

export const ScalableConfigurator = ({ 
  offerType, 
  basePrice,
  baseMonthlyPrice,
  onPriceChange 
}: ScalableConfiguratorProps) => {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  
  const features = scalableFeatures.filter(f => f.category === offerType);
  const requiredFeatures = features.filter(f => f.required);
  const optionalFeatures = features.filter(f => !f.required);

  useEffect(() => {
    // Auto-select required features
    const requiredIds = requiredFeatures.map(f => f.id);
    setSelectedFeatures(requiredIds);
  }, [offerType]);

  useEffect(() => {
    const totalAdditionalPrice = selectedFeatures.reduce((sum, featureId) => {
      const feature = features.find(f => f.id === featureId);
      return sum + (feature?.price || 0);
    }, 0);
    
    const totalMonthlyPrice = baseMonthlyPrice + selectedFeatures.reduce((sum, featureId) => {
      const feature = features.find(f => f.id === featureId);
      return sum + (feature?.monthlyPrice || 0);
    }, 0);
    
    onPriceChange(basePrice + totalAdditionalPrice, totalMonthlyPrice, selectedFeatures);
  }, [selectedFeatures, basePrice, baseMonthlyPrice]);

  const handleToggleFeature = (featureId: string) => {
    const feature = features.find(f => f.id === featureId);
    if (feature?.required) return;

    setSelectedFeatures(prev => 
      prev.includes(featureId)
        ? prev.filter(id => id !== featureId)
        : [...prev, featureId]
    );
  };

  const calculateTotal = () => {
    const additionalPrice = selectedFeatures.reduce((sum, featureId) => {
      const feature = features.find(f => f.id === featureId);
      return sum + (feature?.price || 0);
    }, 0);
    return basePrice + additionalPrice;
  };

  const calculateMonthlyTotal = () => {
    return baseMonthlyPrice + selectedFeatures.reduce((sum, featureId) => {
      const feature = features.find(f => f.id === featureId);
      return sum + (feature?.monthlyPrice || 0);
    }, 0);
  };

  const totalPrice = calculateTotal();
  const totalMonthlyPrice = calculateMonthlyTotal();

  return (
    <Card className="bg-navy-light border-navy-medium p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold text-white">
            Personnalisez votre {
              offerType === "vitrine" ? "site vitrine" : 
              offerType === "ecommerce" ? "e-commerce" :
              offerType === "wordpress_onepage" ? "one page" :
              offerType === "wordpress_vitrine" ? "site vitrine WordPress" :
              "e-commerce WordPress"
            }
          </h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-gray-400">Setup</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={totalPrice}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="text-xl font-bold text-primary"
              >
                {totalPrice.toLocaleString()}€
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Mensuel</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={totalMonthlyPrice}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="text-xl font-bold text-primary"
              >
                {totalMonthlyPrice.toLocaleString()}€/mois
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Required Features */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
          Inclus dans l'offre de base
          <Badge className="bg-primary/20 text-primary border-primary/30">
            {basePrice}€
          </Badge>
        </h4>
        <div className="space-y-2">
          {requiredFeatures.map((feature) => (
            <Card
              key={feature.id}
              className="bg-navy-dark border-navy-medium p-4 opacity-100"
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={true}
                  disabled={true}
                  className="mt-1 opacity-50"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-white">{feature.name}</p>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                      Inclus
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{feature.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Optional Features */}
      <div>
        <h4 className="text-sm font-semibold text-gray-300 mb-3">
          Fonctionnalités additionnelles (optionnelles)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {optionalFeatures.map((feature) => {
            const isSelected = selectedFeatures.includes(feature.id);
            return (
              <motion.div
                key={feature.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className={`bg-navy-dark border-navy-medium p-4 cursor-pointer transition-all ${
                    isSelected ? 'border-primary ring-1 ring-primary' : 'hover:border-primary/50'
                  }`}
                  onClick={() => handleToggleFeature(feature.id)}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => handleToggleFeature(feature.id)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-white">{feature.name}</p>
                        <div className="flex gap-2">
                          <Badge className={`text-xs ${
                            isSelected 
                              ? 'bg-primary text-white' 
                              : 'bg-navy-medium text-gray-300'
                          }`}>
                            +{feature.price}€
                          </Badge>
                          {feature.monthlyPrice && (
                            <Badge className={`text-xs ${
                              isSelected 
                                ? 'bg-primary/80 text-white' 
                                : 'bg-navy-medium/80 text-gray-300'
                            }`}>
                              +{feature.monthlyPrice}€/mois
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{feature.description}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Price Summary */}
      <div className="mt-6 pt-6 border-t border-navy-medium">
        <div className="grid grid-cols-2 gap-6">
          {/* Setup costs */}
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Coûts de mise en place</h4>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-400">Prix de base</span>
              <span className="text-white font-medium">{basePrice}€</span>
            </div>
            {selectedFeatures.filter(id => !requiredFeatures.find(f => f.id === id)).map(featureId => {
              const feature = features.find(f => f.id === featureId);
              if (!feature) return null;
              return (
                <motion.div
                  key={featureId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center justify-between text-sm mb-2"
                >
                  <span className="text-gray-400">{feature.name}</span>
                  <span className="text-primary font-medium">+{feature.price}€</span>
                </motion.div>
              );
            })}
            <div className="flex items-center justify-between text-lg font-bold mt-4 pt-4 border-t border-navy-medium">
              <span className="text-white">Total Setup</span>
              <span className="text-primary">{totalPrice.toLocaleString()}€</span>
            </div>
          </div>

          {/* Monthly costs */}
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Coûts mensuels</h4>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-400">Base mensuelle</span>
              <span className="text-white font-medium">{baseMonthlyPrice}€/mois</span>
            </div>
            {selectedFeatures.filter(id => {
              const feature = features.find(f => f.id === id);
              return feature && feature.monthlyPrice && feature.monthlyPrice > 0 && !requiredFeatures.find(f => f.id === id);
            }).map(featureId => {
              const feature = features.find(f => f.id === featureId);
              if (!feature || !feature.monthlyPrice) return null;
              return (
                <motion.div
                  key={featureId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center justify-between text-sm mb-2"
                >
                  <span className="text-gray-400">{feature.name}</span>
                  <span className="text-primary font-medium">+{feature.monthlyPrice}€/mois</span>
                </motion.div>
              );
            })}
            <div className="flex items-center justify-between text-lg font-bold mt-4 pt-4 border-t border-navy-medium">
              <span className="text-white">Total Mensuel</span>
              <span className="text-primary">{totalMonthlyPrice.toLocaleString()}€/mois</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
