import { useState, useEffect } from "react";
import { Settings, Volume2, VolumeX, Eye, RotateCcw, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

const FloatingButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [lineHeight, setLineHeight] = useState(1.6);
  const [highContrast, setHighContrast] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1); // 0.7 = lent, 1 = normal, 1.3 = rapide
  const isMobile = useIsMobile();

  useEffect(() => {
    // Charger les préférences
    const savedFontSize = localStorage.getItem('accessibility-fontSize');
    const savedLineHeight = localStorage.getItem('accessibility-lineHeight');
    const savedContrast = localStorage.getItem('accessibility-contrast');
    const savedAudio = localStorage.getItem('accessibility-audio');
    
    if (savedFontSize) {
      const size = parseInt(savedFontSize);
      setFontSize(size);
      document.documentElement.style.fontSize = `${size}px`;
    }
    
    if (savedLineHeight) {
      const height = parseFloat(savedLineHeight);
      setLineHeight(height);
      document.body.style.lineHeight = `${height}`;
    }

    if (savedContrast === 'true') {
      setHighContrast(true);
      document.body.classList.add('high-contrast');
    }

    if (savedAudio === 'true') {
      setAudioEnabled(true);
    }

    const savedRate = localStorage.getItem('accessibility-speechRate');
    if (savedRate) {
      setSpeechRate(parseFloat(savedRate));
    }
  }, []);

  const handleFontSizeChange = (value: number[]) => {
    const size = value[0];
    setFontSize(size);
    document.documentElement.style.fontSize = `${size}px`;
    localStorage.setItem('accessibility-fontSize', size.toString());
  };

  const handleLineHeightChange = (value: number[]) => {
    const height = value[0];
    setLineHeight(height);
    document.body.style.lineHeight = `${height}`;
    localStorage.setItem('accessibility-lineHeight', height.toString());
  };

  const handleContrastToggle = (checked: boolean) => {
    setHighContrast(checked);
    localStorage.setItem('accessibility-contrast', checked.toString());
    if (checked) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  };

  const handleAudioToggle = (checked: boolean) => {
    setAudioEnabled(checked);
    localStorage.setItem('accessibility-audio', checked.toString());
    if (!checked && isSpeaking) {
      // Arrêter complètement la lecture
      window.speechSynthesis.cancel();
      setTimeout(() => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }, 100);
    }
  };

  const speakContent = () => {
    if (!audioEnabled) return;

    if (isSpeaking) {
      // Forcer l'arrêt complet de la synthèse vocale
      window.speechSynthesis.cancel();
      // Petit délai pour s'assurer que l'arrêt est effectif
      setTimeout(() => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }, 100);
      return;
    }

    // S'assurer qu'aucune lecture n'est en cours
    window.speechSynthesis.cancel();

    // Récupérer le contenu de la page
    const mainContent = document.querySelector('main');
    if (!mainContent) return;

    const text = mainContent.innerText;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = speechRate;
    utterance.pitch = 1;

    utterance.onend = () => {
      setIsSpeaking(false);
    };
    
    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeechRateChange = (value: number) => {
    setSpeechRate(value);
    localStorage.setItem('accessibility-speechRate', value.toString());
  };

  const resetSettings = () => {
    setFontSize(16);
    setLineHeight(1.6);
    setHighContrast(false);
    setAudioEnabled(false);
    setSpeechRate(1);
    
    document.documentElement.style.fontSize = '16px';
    document.body.style.lineHeight = '1.6';
    document.body.classList.remove('high-contrast');
    
    localStorage.removeItem('accessibility-fontSize');
    localStorage.removeItem('accessibility-lineHeight');
    localStorage.removeItem('accessibility-contrast');
    localStorage.removeItem('accessibility-audio');
    localStorage.removeItem('accessibility-speechRate');

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const buttonSize = isMobile ? 56 : 64;

  return (
    <>
      <style>{`
        .high-contrast {
          filter: contrast(1.5) brightness(1.1);
        }
        
        .high-contrast * {
          text-shadow: 0 0 1px rgba(0, 0, 0, 0.5);
        }
      `}</style>
      
      <div className="fixed bottom-4 left-4 z-[9999] md:bottom-6 md:left-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="bg-primary hover:bg-primary/90 text-white rounded-full shadow-2xl border-2 border-white/20 flex items-center justify-center transition-colors"
          style={{ width: buttonSize, height: buttonSize }}
          aria-label="Accessibilité"
        >
          <Settings size={isMobile ? 24 : 28} />
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="fixed bottom-20 left-4 md:bottom-24 md:left-6 w-[calc(100vw-2rem)] max-w-sm bg-navy-dark/95 backdrop-blur-lg border border-primary/30 rounded-xl shadow-2xl overflow-hidden"
            >
              <div className="p-4 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base md:text-lg font-bold text-white flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Accessibilité
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="text-white hover:bg-white/10 h-8 w-8"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-4 md:space-y-5">
                  {/* Taille du texte */}
                  <div className="space-y-2">
                    <label className="text-sm md:text-base text-white/90 block">
                      Taille du texte: <span className="font-semibold text-primary">{fontSize}px</span>
                    </label>
                    <Slider
                      value={[fontSize]}
                      onValueChange={handleFontSizeChange}
                      min={14}
                      max={24}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  {/* Espacement des lignes */}
                  <div className="space-y-2">
                    <label className="text-sm md:text-base text-white/90 block">
                      Espacement: <span className="font-semibold text-primary">{lineHeight.toFixed(1)}</span>
                    </label>
                    <Slider
                      value={[lineHeight]}
                      onValueChange={handleLineHeightChange}
                      min={1.2}
                      max={2.5}
                      step={0.1}
                      className="w-full"
                    />
                  </div>

                  {/* Contraste élevé */}
                  <div className="flex items-center justify-between py-2 border-t border-white/10">
                    <label className="text-sm md:text-base text-white/90 flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      Contraste élevé
                    </label>
                    <Switch
                      checked={highContrast}
                      onCheckedChange={handleContrastToggle}
                    />
                  </div>

                  {/* Audio */}
                  <div className="space-y-3 border-t border-white/10 pt-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm md:text-base text-white/90 flex items-center gap-2">
                        {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        Lecture audio
                      </label>
                      <Switch
                        checked={audioEnabled}
                        onCheckedChange={handleAudioToggle}
                      />
                    </div>
                    
                    {audioEnabled && (
                      <>
                        <div className="space-y-2">
                          <label className="text-sm md:text-base text-white/90 block">
                            Vitesse de lecture: <span className="font-semibold text-primary">
                              {speechRate === 0.7 ? 'Lent' : speechRate === 1 ? 'Normal' : 'Rapide'}
                            </span>
                          </label>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleSpeechRateChange(0.7)}
                              variant={speechRate === 0.7 ? "default" : "outline"}
                              className="flex-1 text-xs"
                              size="sm"
                            >
                              Lent
                            </Button>
                            <Button
                              onClick={() => handleSpeechRateChange(1)}
                              variant={speechRate === 1 ? "default" : "outline"}
                              className="flex-1 text-xs"
                              size="sm"
                            >
                              Normal
                            </Button>
                            <Button
                              onClick={() => handleSpeechRateChange(1.3)}
                              variant={speechRate === 1.3 ? "default" : "outline"}
                              className="flex-1 text-xs"
                              size="sm"
                            >
                              Rapide
                            </Button>
                          </div>
                        </div>
                        
                        <Button
                          onClick={speakContent}
                          variant={isSpeaking ? "destructive" : "default"}
                          className="w-full transition-all"
                          size="sm"
                        >
                          {isSpeaking ? (
                            <>
                              <VolumeX className="w-4 h-4 mr-2 animate-pulse" />
                              <span className="font-semibold">Arrêter la lecture</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-4 h-4 mr-2" />
                              Lire le contenu
                            </>
                          )}
                        </Button>
                      </>
                    )}
                  </div>

                  {/* Réinitialiser */}
                  <Button
                    onClick={resetSettings}
                    variant="outline"
                    className="w-full border-white/20 text-white hover:bg-white/10"
                    size="sm"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Réinitialiser
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default FloatingButton;
