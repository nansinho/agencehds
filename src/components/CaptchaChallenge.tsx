import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shuffle, Check, Shield, Calculator } from "lucide-react";

interface CaptchaChallengeProps {
  onSuccess: () => void;
  onError: (message: string) => void;
}

type ChallengeType = {
  question: string;
  answer: number;
  hint?: string;
};

const CaptchaChallenge = ({ onSuccess, onError }: CaptchaChallengeProps) => {
  const [challenge, setChallenge] = useState<ChallengeType | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [difficulty, setDifficulty] = useState(1);

  const generateChallenge = useCallback((): ChallengeType => {
    // Simple math challenges that are easy for humans but prevent bots
    const operations = [
      // Level 1: Simple addition
      () => {
        const a = Math.floor(Math.random() * 10) + 1;
        const b = Math.floor(Math.random() * 10) + 1;
        return { question: `${a} + ${b} = ?`, answer: a + b, hint: "Addition simple" };
      },
      // Level 1: Simple subtraction (always positive result)
      () => {
        const b = Math.floor(Math.random() * 10) + 1;
        const a = b + Math.floor(Math.random() * 10) + 1;
        return { question: `${a} - ${b} = ?`, answer: a - b, hint: "Soustraction simple" };
      },
      // Level 2: Simple multiplication
      () => {
        const a = Math.floor(Math.random() * 5) + 2;
        const b = Math.floor(Math.random() * 5) + 2;
        return { question: `${a} × ${b} = ?`, answer: a * b, hint: "Multiplication" };
      },
      // Level 2: Word problem
      () => {
        const a = Math.floor(Math.random() * 5) + 2;
        const b = Math.floor(Math.random() * 5) + 2;
        return { question: `Combien font ${a} plus ${b} ?`, answer: a + b, hint: "En chiffres" };
      },
      // Level 3: Two operations
      () => {
        const a = Math.floor(Math.random() * 10) + 1;
        const b = Math.floor(Math.random() * 5) + 1;
        const c = Math.floor(Math.random() * 5) + 1;
        return { question: `${a} + ${b} - ${c} = ?`, answer: a + b - c, hint: "Calcul mental" };
      },
    ];

    let selectedOps;
    if (difficulty >= 3) {
      selectedOps = operations.slice(2);
    } else if (difficulty >= 2) {
      selectedOps = operations.slice(0, 4);
    } else {
      selectedOps = operations.slice(0, 2);
    }

    const randomOp = selectedOps[Math.floor(Math.random() * selectedOps.length)];
    return randomOp();
  }, [difficulty]);

  useEffect(() => {
    setChallenge(generateChallenge());
  }, [generateChallenge]);

  const handleRefresh = () => {
    setChallenge(generateChallenge());
    setUserAnswer("");
    setAttempts(0);
    setDifficulty(1);
  };

  const handleVerify = async () => {
    if (!challenge || !userAnswer.trim()) return;

    setIsVerifying(true);
    await new Promise(resolve => setTimeout(resolve, 300));

    const numericAnswer = parseInt(userAnswer.trim(), 10);
    const isCorrect = numericAnswer === challenge.answer;

    if (isCorrect) {
      onSuccess();
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      
      if (newAttempts >= 3) {
        onError("Trop de tentatives. Nouveau défi généré.");
        setDifficulty(1);
        setAttempts(0);
      } else {
        // Increase difficulty
        setDifficulty(prev => Math.min(prev + 1, 3));
        onError(`Réponse incorrecte. Essai ${newAttempts}/3`);
      }
      
      setChallenge(generateChallenge());
      setUserAnswer("");
    }

    setIsVerifying(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleVerify();
    }
  };

  if (!challenge) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <Card className="bg-gradient-to-br from-primary/10 via-navy-dark to-navy-dark border-primary/30 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-lg">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-white font-semibold">Vérification de sécurité</h3>
              <p className="text-gray-400 text-xs">Résolvez ce calcul simple</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            className="text-primary hover:text-primary/80 hover:bg-primary/10"
            title="Nouveau défi"
          >
            <Shuffle className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Challenge display */}
          <div className="bg-navy-medium rounded-xl p-6 text-center border border-primary/20">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Calculator className="w-5 h-5 text-primary" />
              <span className="text-gray-400 text-sm">{challenge.hint}</span>
            </div>
            <motion.div
              key={challenge.question}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-3xl md:text-4xl font-bold text-white tracking-wide"
            >
              {challenge.question}
            </motion.div>
          </div>

          {/* Answer input */}
          <div className="relative">
            <Input
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Votre réponse"
              className="bg-navy-medium border-primary/30 text-white text-center text-xl h-14 focus:border-primary"
              autoComplete="off"
              autoFocus
            />
          </div>

          {/* Verify button */}
          <Button
            onClick={handleVerify}
            disabled={isVerifying || !userAnswer.trim()}
            className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-lg font-semibold"
          >
            {isVerifying ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Shuffle className="w-5 h-5" />
              </motion.div>
            ) : (
              <>
                <Check className="w-5 h-5 mr-2" />
                Vérifier
              </>
            )}
          </Button>

          {/* Attempts indicator */}
          {attempts > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center gap-2"
            >
              <div className="flex gap-1">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      i <= attempts ? "bg-amber-500" : "bg-navy-light"
                    }`}
                  />
                ))}
              </div>
              <span className="text-amber-400 text-sm">
                Tentative {attempts}/3
              </span>
            </motion.div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-navy-light">
          <p className="text-gray-500 text-xs text-center flex items-center justify-center gap-2">
            <Shield className="w-3 h-3" />
            Protection anti-spam • Calcul simple pour humains
          </p>
        </div>
      </Card>
    </motion.div>
  );
};

export default CaptchaChallenge;
