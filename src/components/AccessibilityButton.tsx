import { useState } from "react";
import { Volume2, VolumeX, Accessibility } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const AccessibilityButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      // Arrêter toute lecture en cours
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const readPage = () => {
    const mainContent = document.querySelector('main');
    if (mainContent) {
      // Extraire le texte visible
      const text = mainContent.innerText
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 5000); // Limiter à 5000 caractères
      speak(text);
    }
  };

  const enableSimplifiedMode = () => {
    // Augmenter la taille du texte
    document.documentElement.style.fontSize = '18px';
    // Augmenter l'espacement des lignes
    document.body.style.lineHeight = '1.8';
    // Améliorer le contraste
    document.body.style.filter = 'contrast(1.1)';
  };

  const disableSimplifiedMode = () => {
    document.documentElement.style.fontSize = '';
    document.body.style.lineHeight = '';
    document.body.style.filter = '';
  };

  return (
    <TooltipProvider>
      <div className="fixed bottom-6 left-6 z-50 flex flex-col gap-3">
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Bouton Mode Simplifié */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: 0.1 }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      className="w-14 h-14 rounded-full bg-navy-light hover:bg-primary shadow-xl border-2 border-primary/50"
                      onClick={() => {
                        const isEnabled = document.documentElement.style.fontSize === '18px';
                        if (isEnabled) {
                          disableSimplifiedMode();
                        } else {
                          enableSimplifiedMode();
                        }
                      }}
                      aria-label="Activer/désactiver le mode de lecture simplifié"
                    >
                      <Accessibility className="h-6 w-6 text-white" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>Mode lecture simplifiée</p>
                  </TooltipContent>
                </Tooltip>
              </motion.div>

              {/* Bouton Lecture Audio */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: 0.05 }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      className="w-14 h-14 rounded-full bg-navy-light hover:bg-primary shadow-xl border-2 border-primary/50"
                      onClick={() => {
                        if (isSpeaking) {
                          stopSpeaking();
                        } else {
                          readPage();
                        }
                      }}
                      aria-label={isSpeaking ? "Arrêter la lecture audio" : "Lire le contenu de la page"}
                    >
                      {isSpeaking ? (
                        <VolumeX className="h-6 w-6 text-white animate-pulse" />
                      ) : (
                        <Volume2 className="h-6 w-6 text-white" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>{isSpeaking ? "Arrêter la lecture" : "Lire la page"}</p>
                  </TooltipContent>
                </Tooltip>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Bouton Principal */}
        <Tooltip>
          <TooltipTrigger asChild>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                size="icon"
                className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 shadow-2xl border-2 border-white/20"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Ouvrir le menu d'accessibilité"
                aria-expanded={isOpen}
              >
                <Accessibility className="h-8 w-8 text-white" />
              </Button>
            </motion.div>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>Options d'accessibilité</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
};

export default AccessibilityButton;
