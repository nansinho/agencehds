import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shuffle, Check } from "lucide-react";

interface CaptchaType {
  type: "drag-drop";
  question: string;
  answer: string;
  dragItem?: string;
  dropZones?: { id: string; label: string; emoji: string }[];
  difficulty?: number;
}

interface CaptchaChallengeProps {
  onSuccess: () => void;
  onError: (message: string) => void;
}

const CaptchaChallenge = ({ onSuccess, onError }: CaptchaChallengeProps) => {
  const [challenge, setChallenge] = useState<CaptchaType | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [draggedOver, setDraggedOver] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [difficulty, setDifficulty] = useState(1);

  const generateChallenge = (): CaptchaType => {
    // Uniquement des défis glisser-déposer avec difficulté progressive
    const easyDragDrop = [
      {
        question: "Glissez le fruit dans le panier",
        dragItem: "🍎",
        zones: [
          { id: "basket", label: "Panier", emoji: "🧺" },
          { id: "trash", label: "Poubelle", emoji: "🗑️" },
          { id: "fridge", label: "Frigo", emoji: "🧊" }
        ],
        answer: "basket",
        difficulty: 1
      },
      {
        question: "Glissez la lettre dans la boîte",
        dragItem: "✉️",
        zones: [
          { id: "mailbox", label: "Boîte aux lettres", emoji: "📮" },
          { id: "bin", label: "Corbeille", emoji: "🗑️" },
          { id: "desk", label: "Bureau", emoji: "🗄️" }
        ],
        answer: "mailbox",
        difficulty: 1
      },
      {
        question: "Glissez le livre sur l'étagère",
        dragItem: "📚",
        zones: [
          { id: "shelf", label: "Étagère", emoji: "📚" },
          { id: "floor", label: "Sol", emoji: "🟫" },
          { id: "table", label: "Table", emoji: "🪑" }
        ],
        answer: "shelf",
        difficulty: 1
      }
    ];
    
    const mediumDragDrop = [
      {
        question: "Glissez le poisson dans l'eau",
        dragItem: "🐟",
        zones: [
          { id: "water", label: "Eau", emoji: "💧" },
          { id: "fire", label: "Feu", emoji: "🔥" },
          { id: "air", label: "Air", emoji: "💨" },
          { id: "earth", label: "Terre", emoji: "🌍" }
        ],
        answer: "water",
        difficulty: 2
      },
      {
        question: "Glissez la clé dans la serrure",
        dragItem: "🔑",
        zones: [
          { id: "lock", label: "Serrure", emoji: "🔒" },
          { id: "window", label: "Fenêtre", emoji: "🪟" },
          { id: "door", label: "Porte", emoji: "🚪" },
          { id: "safe", label: "Coffre", emoji: "🔐" }
        ],
        answer: "lock",
        difficulty: 2
      },
      {
        question: "Glissez la plante dans le pot",
        dragItem: "🌱",
        zones: [
          { id: "pot", label: "Pot", emoji: "🪴" },
          { id: "vase", label: "Vase", emoji: "🏺" },
          { id: "basket", label: "Panier", emoji: "🧺" },
          { id: "box", label: "Boîte", emoji: "📦" }
        ],
        answer: "pot",
        difficulty: 2
      }
    ];
    
    const hardDragDrop = [
      {
        question: "Glissez l'outil dans la boîte à outils",
        dragItem: "🔧",
        zones: [
          { id: "toolbox", label: "Boîte à outils", emoji: "🧰" },
          { id: "drawer", label: "Tiroir", emoji: "🗄️" },
          { id: "shelf", label: "Étagère", emoji: "📚" },
          { id: "bin", label: "Poubelle", emoji: "🗑️" },
          { id: "garage", label: "Garage", emoji: "🏠" }
        ],
        answer: "toolbox",
        difficulty: 3
      },
      {
        question: "Glissez le médicament dans l'armoire à pharmacie",
        dragItem: "💊",
        zones: [
          { id: "medicine", label: "Pharmacie", emoji: "⚕️" },
          { id: "fridge", label: "Frigo", emoji: "🧊" },
          { id: "cabinet", label: "Placard", emoji: "🗄️" },
          { id: "drawer", label: "Tiroir", emoji: "🗃️" },
          { id: "counter", label: "Comptoir", emoji: "🪑" }
        ],
        answer: "medicine",
        difficulty: 3
      },
      {
        question: "Glissez le document dans le classeur",
        dragItem: "📄",
        zones: [
          { id: "binder", label: "Classeur", emoji: "📁" },
          { id: "shelf", label: "Étagère", emoji: "📚" },
          { id: "desk", label: "Bureau", emoji: "🗄️" },
          { id: "shredder", label: "Destructeur", emoji: "🗑️" },
          { id: "drawer", label: "Tiroir", emoji: "🗃️" }
        ],
        answer: "binder",
        difficulty: 3
      }
    ];
    
    let selectedSet;
    if (difficulty >= 3) {
      selectedSet = hardDragDrop;
    } else if (difficulty >= 2) {
      selectedSet = mediumDragDrop;
    } else {
      selectedSet = easyDragDrop;
    }
    
    const selected = selectedSet[Math.floor(Math.random() * selectedSet.length)];
    return {
      type: "drag-drop",
      question: selected.question,
      answer: selected.answer,
      dragItem: selected.dragItem,
      dropZones: selected.zones,
      difficulty: selected.difficulty
    };
  };

  useEffect(() => {
    setChallenge(generateChallenge());
  }, []);

  const handleRefresh = () => {
    setChallenge(generateChallenge());
    setUserAnswer("");
    setAttempts(0);
    setDraggedOver(null);
    setIsDragging(false);
    setDifficulty(1);
  };

  const handleVerify = async () => {
    if (!challenge) return;

    setIsVerifying(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const answerToCheck = userAnswer.toLowerCase().trim();
    const correctAnswer = challenge.answer.toLowerCase().trim();

    const isCorrect = answerToCheck === correctAnswer;

    if (isCorrect) {
      onSuccess();
    } else {
      setAttempts(prev => prev + 1);
      if (attempts >= 2) {
        onError("Trop de tentatives échouées. Nouveau défi généré.");
        setDifficulty(1);
        setAttempts(0);
        setChallenge(generateChallenge());
        setUserAnswer("");
      } else {
        // Augmenter la difficulté à chaque échec
        setDifficulty(prev => prev + 1);
        onError("Réponse incorrecte. Nouveau défi (plus difficile).");
        setChallenge(generateChallenge());
        setUserAnswer("");
      }
    }

    setIsVerifying(false);
  };

  const handleDragStart = (e: React.DragEvent) => {
    setIsDragging(true);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    setDraggedOver(null);
  };

  const handleDragOver = (e: React.DragEvent, zoneId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDraggedOver(zoneId);
  };

  const handleDragLeave = () => {
    setDraggedOver(null);
  };

  const handleDrop = (e: React.DragEvent, zoneId: string) => {
    e.preventDefault();
    setUserAnswer(zoneId);
    setIsDragging(false);
    setDraggedOver(null);
  };

  // Support pour mobile: tap/click pour sélectionner
  const handleZoneClick = (zoneId: string) => {
    setUserAnswer(zoneId);
  };

  if (!challenge) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <Card className="bg-gradient-to-br from-primary/10 via-navy-dark to-navy-dark border-primary/30 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🎯</span>
            <h3 className="text-white font-semibold">Vérification de sécurité</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            className="text-primary hover:text-primary/80"
          >
            <Shuffle className="w-4 h-4" />
          </Button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={challenge.question}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-4"
          >
            <p className="text-gray-300 text-sm mb-4">
              {challenge.question}
            </p>
            <p className="text-primary/70 text-xs mb-2 text-center">
              💡 Glissez l'élément ou tapez sur la bonne zone
            </p>

            {challenge.dragItem && challenge.dropZones && (
              <div className="space-y-4">
                <div className="flex justify-center mb-6">
                  <div
                    draggable
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    className={`text-6xl p-4 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 border-2 border-primary/50 transition-all hover:scale-110 ${
                      isDragging ? "opacity-50 cursor-grabbing scale-95" : "opacity-100 cursor-grab"
                    }`}
                  >
                    {challenge.dragItem}
                  </div>
                </div>
                
                <div className={`grid gap-3 ${challenge.dropZones.length > 4 ? 'grid-cols-5' : challenge.dropZones.length > 3 ? 'grid-cols-4' : 'grid-cols-3'}`}>
                  {challenge.dropZones.map((zone) => (
                    <motion.div
                      key={zone.id}
                      onDragOver={(e) => handleDragOver(e, zone.id)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, zone.id)}
                      onClick={() => handleZoneClick(zone.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all cursor-pointer touch-manipulation ${
                        userAnswer === zone.id
                          ? "bg-primary/30 border-primary"
                          : draggedOver === zone.id
                          ? "bg-primary/20 border-primary/70 scale-105"
                          : "bg-navy-medium border-navy-light hover:border-primary/50 active:bg-primary/20"
                      }`}
                    >
                      <span className="text-3xl mb-1">{zone.emoji}</span>
                      <span className="text-xs text-gray-300 text-center">{zone.label}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <Button
                onClick={handleVerify}
                disabled={isVerifying || !userAnswer}
                className="flex-1 bg-primary hover:bg-primary/90 text-white"
              >
                {isVerifying ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Shuffle className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Vérifier
                  </>
                )}
              </Button>
            </div>

            {attempts > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-amber-400 text-sm text-center"
              >
                Tentative {attempts}/3 • Difficulté: {difficulty === 1 ? "Facile" : difficulty === 2 ? "Moyen" : "Difficile"}
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 pt-4 border-t border-navy-light">
          <p className="text-gray-500 text-xs text-center">
            🛡️ Protection anti-spam intelligente • Difficulté progressive
          </p>
        </div>
      </Card>
    </motion.div>
  );
};

export default CaptchaChallenge;
