import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Calculator, TrendingDown, Sparkles, PartyPopper } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { BASE_HOURLY_RATE } from "@/data/maintenanceOffers";
import confetti from "canvas-confetti";

const HourlyCalculator = () => {
  const [hours, setHours] = useState(10);
  const previousDiscountRef = useRef<number>(0);

  const calculatePrice = (hours: number) => {
    if (hours <= 5) return { rate: 65, discount: 7 };
    if (hours <= 10) return { rate: 60, discount: 14 };
    if (hours <= 20) return { rate: 55, discount: 21 };
    return { rate: 50, discount: 29 };
  };

  const { rate, discount } = calculatePrice(hours);
  const packPrice = hours * rate;
  const standardPrice = hours * BASE_HOURLY_RATE;
  const savings = standardPrice - packPrice;

  useEffect(() => {
    // Only trigger confetti when crossing the 21% threshold
    if (discount >= 21 && previousDiscountRef.current < 21) {
      const count = 200;
      const defaults = {
        origin: { y: 0.7 }
      };

      function fire(particleRatio: number, opts: any) {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
          spread: 90,
          scalar: 1.2,
        });
      }

      fire(0.25, {
        spread: 26,
        startVelocity: 55,
      });

      fire(0.2, {
        spread: 60,
      });

      fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8
      });

      fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2
      });

      fire(0.1, {
        spread: 120,
        startVelocity: 45,
      });
    }
    
    previousDiscountRef.current = discount;
  }, [discount]);

  return (
    <Card className="bg-navy-medium border-navy-light hover:border-primary/50 transition-all duration-300 overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/5" />
      
      <CardContent className="p-8 relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Calculator className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">Calculateur d'économies</h3>
            <p className="text-gray-400 text-sm">Découvrez combien vous économisez avec nos packs</p>
          </div>
        </div>

        <div className="space-y-8">
          {/* Slider */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="text-white font-semibold">Nombre d'heures nécessaires</label>
              <motion.div
                key={hours}
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-3xl font-bold text-primary"
              >
                {hours}h
              </motion.div>
            </div>
            <Slider
              value={[hours]}
              onValueChange={(value) => setHours(value[0])}
              min={1}
              max={50}
              step={1}
              className="cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>1h</span>
              <span>25h</span>
              <span>50h</span>
            </div>
          </div>

          {/* Results */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Standard Price */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 bg-navy-dark/50 rounded-lg border border-navy-light"
            >
              <p className="text-gray-400 text-sm mb-2">Tarif standard (70€/h)</p>
              <p className="text-2xl font-bold text-gray-300 line-through">
                {standardPrice}€
              </p>
            </motion.div>

            {/* Pack Price */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 bg-primary/10 rounded-lg border border-primary/30"
            >
              <p className="text-gray-400 text-sm mb-2">Avec pack ({rate}€/h)</p>
              <p className="text-3xl font-bold text-primary">
                {packPrice}€
              </p>
            </motion.div>
          </div>

          {/* Savings Highlight */}
          <motion.div
            key={savings}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className={`p-6 rounded-lg border-2 ${
              discount >= 21
                ? 'bg-gradient-to-r from-purple-500/20 via-primary/20 to-green-500/20 border-primary/50 shadow-lg shadow-primary/30'
                : 'bg-gradient-to-r from-green-500/20 to-primary/20 border-green-500/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={discount >= 21 ? {
                    rotate: [0, 10, -10, 10, 0],
                    scale: [1, 1.1, 1.1, 1.1, 1]
                  } : {}}
                  transition={{ duration: 0.5 }}
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    discount >= 21 ? 'bg-primary/30' : 'bg-green-500/20'
                  }`}
                >
                  {discount >= 21 ? (
                    <PartyPopper className="w-6 h-6 text-primary" />
                  ) : (
                    <TrendingDown className="w-6 h-6 text-green-400" />
                  )}
                </motion.div>
                <div>
                  <p className="text-gray-400 text-sm">Vous économisez</p>
                  <p className={`text-3xl font-bold ${discount >= 21 ? 'text-primary' : 'text-green-400'}`}>
                    {savings}€
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className={`flex items-center gap-2 ${discount >= 21 ? 'text-primary' : 'text-green-400'}`}>
                  <Sparkles className="w-5 h-5" />
                  <span className="text-2xl font-bold">-{discount}%</span>
                </div>
                <p className="text-gray-400 text-xs mt-1">de réduction</p>
              </div>
            </div>
            {discount >= 21 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-4 p-3 bg-primary/10 rounded-lg text-center"
              >
                <p className="text-primary font-bold flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Super économies débloquées ! 🎉
                  <Sparkles className="w-4 h-4" />
                </p>
              </motion.div>
            )}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center p-4 bg-navy-dark/30 rounded-lg"
          >
            <p className="text-gray-300 text-sm">
              💡 <strong className="text-primary">Astuce :</strong> Plus vous prenez d'heures, plus vous économisez !
              {hours >= 20 && " 🎉 Excellent choix !"}
            </p>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HourlyCalculator;
