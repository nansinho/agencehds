import { Check, Sparkles, Globe, Calendar, ShoppingCart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Offer } from "@/data/offers";

interface OfferCardProps {
  offer: Offer;
  isSelected: boolean;
  onSelect: () => void;
}

export const OfferCard = ({ offer, isSelected, onSelect }: OfferCardProps) => {
  const getCategoryBadge = () => {
    switch (offer.category) {
      case "IA":
        return (
          <Badge className="bg-primary/20 text-primary border border-primary/50 backdrop-blur-sm flex items-center gap-1.5 w-fit mb-3">
            <Sparkles className="w-3 h-3" />
            IA
          </Badge>
        );
      case "WordPress":
        return offer.name.toLowerCase().includes("woocommerce") || offer.name.toLowerCase().includes("e-commerce") ? (
          <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/50 backdrop-blur-sm flex items-center gap-1.5 w-fit mb-3">
            <ShoppingCart className="w-3 h-3" />
            WooCommerce
          </Badge>
        ) : (
          <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/50 backdrop-blur-sm flex items-center gap-1.5 w-fit mb-3">
            <Globe className="w-3 h-3" />
            WordPress
          </Badge>
        );
      case "Réservation":
        return (
          <Badge className="bg-orange-500/20 text-orange-300 border border-orange-500/50 backdrop-blur-sm flex items-center gap-1.5 w-fit mb-3">
            <Calendar className="w-3 h-3" />
            Réservation
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Card 
      className={`relative overflow-hidden transition-colors duration-200 cursor-pointer bg-navy-medium border-2 h-full ${
        isSelected 
          ? 'border-primary shadow-lg shadow-primary/20' 
          : 'border-navy-light hover:border-primary/50'
      }`}
      onClick={onSelect}
    >
      <div 
        className={`absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent transition-opacity duration-300 pointer-events-none ${
          isSelected ? 'opacity-100' : 'opacity-0'
        }`}
      />
      
      {offer.recommended && (
        <Badge className="absolute top-4 right-4 bg-primary text-white border-0 z-20">
          Recommandé
        </Badge>
      )}
      
      <CardContent className="p-6 relative z-10">
        {getCategoryBadge()}
        <h3 className="text-xl font-bold text-white mb-2">{offer.name}</h3>
        <p className="text-gray-400 text-sm mb-6">{offer.description}</p>
        
        <div className="mb-6">
          <div className="text-3xl font-bold text-primary mb-1">
            {offer.setupPrice}€
          </div>
          <div className="text-sm text-gray-400">
            puis {offer.monthlyPrice}€/mois
          </div>
        </div>

        <div className="space-y-2.5 mb-6">
          {offer.features.map((feature, index) => {
            const isNegative = feature.includes('❌');
            return (
              <div 
                key={index} 
                className="flex items-start gap-2"
              >
                {!isNegative && (
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="text-primary w-3 h-3" />
                  </div>
                )}
                <span className={`text-sm ${isNegative ? 'text-gray-400 ml-0' : 'text-gray-300'}`}>
                  {feature}
                </span>
              </div>
            );
          })}
        </div>

        <Button 
          className={`w-full transition-colors duration-200 ${
            isSelected 
              ? 'bg-primary hover:bg-primary/90 text-white' 
              : 'bg-navy-light border-2 border-primary text-primary hover:bg-primary hover:text-white'
          }`}
        >
          {isSelected ? '✓ Sélectionné' : 'Choisir cette offre'}
        </Button>
      </CardContent>
    </Card>
  );
};