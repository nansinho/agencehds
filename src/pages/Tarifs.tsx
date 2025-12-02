import { motion } from "framer-motion";
import { Check, Clock, Shield, Zap, Calendar, DollarSign, Bot, Wrench, Sparkles, Globe, ShoppingCart } from "lucide-react";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import Breadcrumb from "@/components/Breadcrumb";
import PageHero from "@/components/PageHero";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { offers } from "@/data/offers";
import { maintenanceOffers, hourlyPackages } from "@/data/maintenanceOffers";
import { additionalOptions } from "@/data/additionalOptions";
import { Link } from "react-router-dom";
import HourlyCalculator from "@/components/HourlyCalculator";

const Tarifs = () => {
  const [contractType, setContractType] = useState<"6months" | "12months" | "24months">("12months");
  const [selectedOptions, setSelectedOptions] = useState<{[key: string]: string[]}>({});

  const toggleOption = (maintenanceId: string, optionId: string) => {
    setSelectedOptions(prev => {
      const current = prev[maintenanceId] || [];
      if (current.includes(optionId)) {
        return { ...prev, [maintenanceId]: current.filter(id => id !== optionId) };
      } else {
        return { ...prev, [maintenanceId]: [...current, optionId] };
      }
    });
  };

  const calculateTotal = (maintenanceId: string, basePrice: number) => {
    const selected = selectedOptions[maintenanceId] || [];
    const monthlyTotal = selected.reduce((sum, optionId) => {
      const option = additionalOptions.find(o => o.id === optionId);
      return sum + (option?.monthlyPrice || 0);
    }, basePrice);
    const setupTotal = selected.reduce((sum, optionId) => {
      const option = additionalOptions.find(o => o.id === optionId);
      return sum + (option?.setupPrice || 0);
    }, 0);
    return { monthlyTotal, setupTotal };
  };

  const getCategoryIcon = (category: string) => {
    if (category === "IA") return <Bot className="w-4 h-4" />;
    if (category === "WordPress") return <Wrench className="w-4 h-4" />;
    return null;
  };

  const getMaintenanceBadges = (offerId: string) => {
    if (offerId === "maintenance_wordpress") {
      return (
        <>
          <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/50 backdrop-blur-sm flex items-center gap-1.5">
            <Globe className="w-3 h-3" />
            WordPress
          </Badge>
          <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/50 backdrop-blur-sm flex items-center gap-1.5">
            <ShoppingCart className="w-3 h-3" />
            WooCommerce
          </Badge>
        </>
      );
    } else if (offerId === "maintenance_ia") {
      return (
        <Badge className="bg-primary/20 text-primary border border-primary/50 backdrop-blur-sm flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" />
          IA
        </Badge>
      );
    }
    return null;
  };

  const getOfferCategoryBadge = (offer: typeof offers[0]) => {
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
    <>
      <UniversalSEO 
        title="Tarifs & Prix - Sites Web à partir de 990€ | Agence HDS"
        description="Tarifs transparents pour la création de sites web : sites vitrine dès 990€, e-commerce dès 4990€, applications sur mesure. Maintenance incluse dès 190€/mois."
      />
      <StructuredData type="professionalService" />
      <StructuredData type="service" data={{
        serviceType: "Tarification web",
        name: "Tarifs création de sites web",
        description: "Tarifs transparents pour la création de sites web professionnels. Sites vitrine à partir de 990€, e-commerce dès 4990€."
      }} />
      <div className="min-h-screen bg-navy-dark">
        <Header />
        <Breadcrumb />
      
      <PageHero
        title={{ gradient: "Nos Tarifs" }}
        subtitle="Des solutions flexibles adaptées à tous les budgets, de la startup à l'entreprise"
        icon={<DollarSign className="w-16 h-16 text-primary" />}
      />

      <main className="py-20">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="sites" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-12 max-w-3xl mx-auto">
              <TabsTrigger value="sites">Sites Web</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
              <TabsTrigger value="heures">Quotas Horaires</TabsTrigger>
            </TabsList>

            {/* Sites Web */}
            <TabsContent value="sites">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="text-center mb-12">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    Création de Sites Web
                  </h2>
                  <p className="text-gray-400 max-w-2xl mx-auto">
                    Solutions complètes de A à Z avec hébergement, maintenance et support inclus
                  </p>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
                {offers.map((offer, index) => (
                  <motion.div key={offer.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                    <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.3 }}>
                      <Card className={`bg-navy-medium border-2 min-h-[480px] flex flex-col ${
                        offer.recommended ? 'border-primary shadow-lg shadow-primary/20' : 'border-navy-light'
                      }`}>
                        <CardContent className="p-6 flex flex-col flex-grow">
                          {getOfferCategoryBadge(offer)}
                          {offer.recommended && (
                            <Badge className="bg-primary text-white border-0 w-fit mb-3">
                              Recommandé
                            </Badge>
                          )}
                          <h3 className="text-xl font-bold text-white mb-2">{offer.name}</h3>
                          <p className="text-gray-400 text-sm mb-4">{offer.description}</p>
                          
                          <div className="mb-4">
                            <div className="text-3xl font-bold text-primary">
                              {offer.setupPrice}€
                            </div>
                            <div className="text-sm text-gray-400">
                              puis {offer.monthlyPrice}€/mois
                            </div>
                          </div>

                          <ul className="space-y-2 mb-6 flex-grow">
                            {offer.features.slice(0, 4).map((feature, idx) => {
                              const isNegative = feature.includes('❌');
                              return (
                                <li key={idx} className="flex items-start gap-3 text-sm">
                                  {!isNegative && (
                                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                                  )}
                                  <span className={`text-gray-300 ${isNegative ? 'ml-0' : ''}`}>{feature}</span>
                                </li>
                              );
                            })}
                          </ul>

                          <Link to="/commander">
                            <Button className="w-full bg-primary hover:bg-primary/90">
                              Choisir
                            </Button>
                          </Link>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </motion.div>
                ))}
              </div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <div className="text-center">
                  <Link to="/commander">
                    <Button size="lg" className="bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white">
                      Personnaliser mon offre
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </TabsContent>

            {/* Maintenance */}
            <TabsContent value="maintenance">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="text-center mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    Services de Maintenance
                  </h2>
                  <p className="text-gray-400 max-w-2xl mx-auto mb-6">
                    Vous avez déjà un site ? Nous le maintenons pour vous en toute sérénité
                  </p>
                  
                  {/* Contract Type Selector */}
                  <div className="flex items-center justify-center gap-4 mb-8">
                    <Button
                      variant={contractType === "6months" ? "default" : "outline"}
                      onClick={() => setContractType("6months")}
                      className={contractType === "6months" ? "bg-primary" : "border-primary text-primary"}
                    >
                      Contrat 6 mois
                    </Button>
                    <Button
                      variant={contractType === "12months" ? "default" : "outline"}
                      onClick={() => setContractType("12months")}
                      className={contractType === "12months" ? "bg-primary" : "border-primary text-primary"}
                    >
                      Contrat 12 mois <Badge className="ml-2 bg-green-500">1 mois offert</Badge>
                    </Button>
                    <Button
                      variant={contractType === "24months" ? "default" : "outline"}
                      onClick={() => setContractType("24months")}
                      className={contractType === "24months" ? "bg-primary" : "border-primary text-primary"}
                    >
                      Contrat 24 mois <Badge className="ml-2 bg-green-500">2 mois offerts</Badge>
                    </Button>
                  </div>
                </div>
              </motion.div>

              <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                {maintenanceOffers.map((offer, index) => {
                  const basePrice = contractType === "24months" 
                    ? offer.monthlyPrice24Months 
                    : contractType === "12months" 
                    ? offer.monthlyPrice12Months 
                    : offer.monthlyPrice6Months;
                  const { monthlyTotal, setupTotal } = calculateTotal(offer.id, basePrice);
                  const relevantOptions = additionalOptions.filter(opt => 
                    opt.categories.some(cat => cat === "Tous" || offer.categories.includes(cat as "IA" | "WordPress" | "Tous"))
                  );

                  return (
                    <motion.div key={offer.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.15 }}>
                      <motion.div 
                        whileHover={{ 
                          y: -12,
                          scale: 1.02,
                          transition: { duration: 0.3, ease: "easeOut" }
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <Card className={`p-6 min-h-[650px] flex flex-col transition-all duration-300 ${
                          offer.popular 
                            ? 'bg-navy-medium border-primary shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30' 
                            : 'bg-navy-medium border-navy-light hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10'
                        }`}>
                          <div className="flex-grow">
                            <div className="flex items-center gap-2 mb-4 flex-wrap">
                              {offer.popular && (
                                <Badge className="bg-primary/10 text-primary border border-primary/30">
                                  Populaire
                                </Badge>
                              )}
                              {getMaintenanceBadges(offer.id)}
                            </div>
                            
                            <div className="mb-4">
                              <h3 className="text-xl font-bold text-white mb-2">{offer.name}</h3>
                              <p className="text-gray-400 text-sm">{offer.description}</p>
                            </div>

                            <div className="mb-6">
                              <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold text-primary">{monthlyTotal}€</span>
                                <span className="text-gray-400">/mois</span>
                              </div>
                              {setupTotal > 0 && (
                                <p className="text-sm text-orange-400 mt-1">
                                  + {setupTotal}€ frais ponctuels
                                </p>
                              )}
                              {contractType === "12months" && (
                                <p className="text-sm text-green-400 mt-1">
                                  🎁 1 mois offert (Économisez {offer.monthlyPrice6Months}€)
                                </p>
                              )}
                              {contractType === "24months" && (
                                <p className="text-sm text-green-400 mt-1">
                                  🎁 2 mois offerts (Économisez {(offer.monthlyPrice6Months * 2).toFixed(0)}€)
                                </p>
                              )}
                            </div>

                            <ul className="space-y-3 mb-6">
                              {offer.features.map((feature, idx) => {
                                const isNegative = feature.includes('❌');
                                return (
                                  <li key={idx} className="flex items-start gap-3 text-sm">
                                    {!isNegative && (
                                      <Shield className="text-primary w-5 h-5 mt-0.5 flex-shrink-0" />
                                    )}
                                    <span className={`text-gray-300 ${isNegative ? 'ml-0' : ''}`}>{feature}</span>
                                  </li>
                                );
                              })}
                            </ul>

                            {/* Additional Options */}
                            {relevantOptions.length > 0 && (
                              <div className="border-t border-navy-light pt-4 mb-4">
                                <p className="text-sm font-semibold text-white mb-3">Options disponibles:</p>
                                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                  {relevantOptions.map(option => {
                                    const isSelected = (selectedOptions[offer.id] || []).includes(option.id);
                                    return (
                                      <motion.div
                                        key={option.id}
                                        whileHover={{ scale: 1.02, x: 4 }}
                                        whileTap={{ scale: 0.98 }}
                                        transition={{ duration: 0.2 }}
                                        onClick={() => toggleOption(offer.id, option.id)}
                                        className={`
                                          p-3 rounded-lg border cursor-pointer transition-all duration-200
                                          ${isSelected 
                                            ? 'bg-primary/10 border-primary shadow-md shadow-primary/20' 
                                            : 'bg-navy-dark/50 border-navy-light hover:border-primary/50 hover:bg-navy-dark/80'
                                          }
                                        `}
                                      >
                                        <div className="flex items-start gap-3">
                                          <div className={`
                                            w-2 h-2 rounded-full flex-shrink-0 mt-2 transition-all
                                            ${isSelected ? 'bg-primary shadow-lg shadow-primary/50' : 'bg-gray-600'}
                                          `} />
                                          <div className="flex-1">
                                            <p className={`text-sm font-medium transition-colors ${
                                              isSelected ? 'text-white' : 'text-gray-300'
                                            }`}>
                                              {option.name}
                                            </p>
                                            <p className="text-xs mt-0.5">
                                              {option.setupPrice > 0 && option.monthlyPrice > 0 ? (
                                                <span className="text-primary font-medium">{option.setupPrice}€ + {option.monthlyPrice}€/mois</span>
                                              ) : option.setupPrice > 0 ? (
                                                <span className="text-orange-400 font-medium">{option.setupPrice}€ ponctuel</span>
                                              ) : (
                                                <span className="text-primary font-medium">+{option.monthlyPrice}€/mois</span>
                                              )}
                                            </p>
                                          </div>
                                        </div>
                                      </motion.div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>

                          <Link to={`/commander-maintenance?offer=${offer.id}`}>
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              transition={{ duration: 0.2 }}
                            >
                              <Button 
                                className={`w-full transition-all duration-300 ${
                                  offer.popular 
                                    ? 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40' 
                                    : 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/30'
                                }`}
                              >
                                Souscrire en ligne
                              </Button>
                            </motion.div>
                          </Link>
                        </Card>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>
            </TabsContent>

            {/* Quotas Horaires */}
            <TabsContent value="heures">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="text-center mb-12">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    Packs d'Heures & Formation
                  </h2>
                  <p className="text-gray-400 max-w-2xl mx-auto">
                    Besoin d'aide ponctuelle, de modifications ou de formation ? Achetez un quota d'heures
                  </p>
                </div>
              </motion.div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-12">
                {hourlyPackages.map((pack, index) => (
                  <motion.div key={pack.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.15 }}>
                    <motion.div
                      whileHover={{ y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className={`p-6 h-full flex flex-col ${
                        pack.popular 
                          ? 'bg-navy-medium border-primary shadow-lg shadow-primary/20' 
                          : 'bg-navy-medium border-navy-light'
                      }`}>
                        <div className="flex-grow">
                          <div className="flex items-center justify-between mb-4">
                            {pack.popular && (
                              <Badge className="bg-primary text-white border-0">
                                Populaire
                              </Badge>
                            )}
                            {pack.discount && (
                              <Badge className="bg-green-500/20 text-green-300 border-green-500/50 ml-auto">
                                -{pack.discount}%
                              </Badge>
                            )}
                          </div>

                          <h3 className="text-xl font-bold text-white mb-2">{pack.name}</h3>
                          
                          <div className="mb-4">
                            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                              <Clock className="w-4 h-4 text-primary" />
                              {pack.hours} heures
                            </div>
                            <div className="flex items-center gap-2 text-gray-400 text-sm">
                              <Calendar className="w-4 h-4 text-primary" />
                              Valable {pack.validity}
                            </div>
                          </div>

                          <div className="mb-6">
                            <div className="text-3xl font-bold text-primary mb-1">
                              {pack.totalPrice}€
                            </div>
                            <div className="text-sm text-gray-400">
                              soit {pack.pricePerHour}€/heure
                            </div>
                          </div>

                          <ul className="space-y-2 mb-6">
                            {pack.features.map((feature, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <Zap className="text-primary w-4 h-4 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-300">{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Link to={`/commander-heures?package=${pack.id}`}>
                          <Button 
                            className={`w-full ${
                              pack.popular 
                                ? 'bg-primary hover:bg-primary/90 text-white' 
                                : 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white'
                            }`}
                          >
                            Commander
                          </Button>
                        </Link>
                      </Card>
                    </motion.div>
                  </motion.div>
                ))}
              </div>

              {/* Calculator */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                <div className="max-w-4xl mx-auto mb-12">
                  <HourlyCalculator />
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
                <div className="mt-12 p-8 bg-navy-medium border-2 border-primary/30 rounded-lg max-w-4xl mx-auto">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Zap className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">
                        Besoin de plus d'heures ?
                      </h3>
                      <p className="text-gray-400 mb-4">
                        Pour les besoins importants (100h+), contactez-nous pour un devis personnalisé avec des tarifs préférentiels.
                      </p>
                      <Link to="/contact">
                        <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                          Demander un devis sur-mesure
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

        <Footer />
      </div>
    </>
  );
};

export default Tarifs;
