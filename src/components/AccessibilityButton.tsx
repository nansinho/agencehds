import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Volume2, VolumeX, Settings, Type, Contrast, Gauge, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AccessibilitySettings {
  fontSize: number;
  lineHeight: number;
  contrast: number;
  dyslexicFont: boolean;
  speechRate: number;
  speechVolume: number;
  speechVoice: string;
  highContrast: boolean;
}

const STORAGE_KEY = 'accessibility-settings';

const defaultSettings: AccessibilitySettings = {
  fontSize: 16,
  lineHeight: 1.6,
  contrast: 1,
  dyslexicFont: false,
  speechRate: 0.9,
  speechVolume: 0.8,
  speechVoice: 'default',
  highContrast: false,
};

const AccessibilityButton = () => {
  const [mounted, setMounted] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  // S'assurer que le composant est monté côté client
  useEffect(() => {
    setMounted(true);
    console.log('AccessibilityButton mounted');
  }, []);

  // Charger les voix disponibles
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      // Filtrer les voix françaises en priorité
      const frenchVoices = voices.filter(v => v.lang.startsWith('fr'));
      const otherVoices = voices.filter(v => !v.lang.startsWith('fr'));
      setAvailableVoices([...frenchVoices, ...otherVoices]);
    };

    loadVoices();
    
    // Les voix peuvent se charger de manière asynchrone
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Appliquer les paramètres sauvegardés au chargement
  useEffect(() => {
    applySettings(settings);
  }, []);

  // Sauvegarder les paramètres
  const saveSettings = (newSettings: AccessibilitySettings) => {
    setSettings(newSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
    applySettings(newSettings);
  };

  // Appliquer les paramètres visuels
  const applySettings = (settings: AccessibilitySettings) => {
    const root = document.documentElement;
    const body = document.body;

    root.style.fontSize = `${settings.fontSize}px`;
    body.style.lineHeight = `${settings.lineHeight}`;
    body.style.filter = `contrast(${settings.contrast})`;

    if (settings.dyslexicFont) {
      body.style.fontFamily = "'Comic Sans MS', 'OpenDyslexic', cursive, sans-serif";
    } else {
      body.style.fontFamily = '';
    }

    if (settings.highContrast) {
      root.classList.add('high-contrast');
      body.style.filter = 'contrast(1.3) brightness(1.1)';
    } else {
      root.classList.remove('high-contrast');
    }
  };

  // Réinitialiser les paramètres
  const resetSettings = () => {
    saveSettings(defaultSettings);
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      // Arrêter toute lecture en cours
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Sélectionner la voix
      if (settings.speechVoice && settings.speechVoice !== 'default' && availableVoices.length > 0) {
        const selectedVoice = availableVoices.find(v => v.name === settings.speechVoice);
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }
      
      utterance.lang = 'fr-FR';
      utterance.rate = settings.speechRate;
      utterance.volume = settings.speechVolume;
      utterance.pitch = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      // Petit délai pour s'assurer que le cancel a pris effet
      setTimeout(() => {
        window.speechSynthesis.speak(utterance);
      }, 100);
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
      const text = mainContent.innerText
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 5000);
      speak(text);
    }
  };

  // Ne rien afficher si pas encore monté côté client
  if (!mounted) {
    return null;
  }

  const content = (
    <div 
      style={{ 
        position: 'fixed', 
        bottom: '1.5rem', 
        left: '1.5rem', 
        zIndex: 9999,
        pointerEvents: 'auto'
      }}
    >
      <TooltipProvider>
        <div className="flex items-end gap-4">
          {/* Panneau de paramètres */}
          <AnimatePresence>
            {showPanel && (
              <motion.div
                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="w-80 p-6 bg-navy-light border-primary/30 shadow-2xl">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Eye className="h-5 w-5 text-primary" />
                        Accessibilité
                      </h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={resetSettings}
                        className="text-xs text-gray-400 hover:text-white"
                      >
                        Réinitialiser
                      </Button>
                    </div>

                    {/* Taille de police */}
                    <div className="space-y-3">
                      <Label className="text-white flex items-center gap-2">
                        <Type className="h-4 w-4" />
                        Taille du texte: {settings.fontSize}px
                      </Label>
                      <Slider
                        value={[settings.fontSize]}
                        onValueChange={([value]) => saveSettings({ ...settings, fontSize: value })}
                        min={14}
                        max={24}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    {/* Espacement des lignes */}
                    <div className="space-y-3">
                      <Label className="text-white flex items-center gap-2">
                        <Type className="h-4 w-4" />
                        Espacement: {settings.lineHeight.toFixed(1)}
                      </Label>
                      <Slider
                        value={[settings.lineHeight]}
                        onValueChange={([value]) => saveSettings({ ...settings, lineHeight: value })}
                        min={1.2}
                        max={2.5}
                        step={0.1}
                        className="w-full"
                      />
                    </div>

                    {/* Contraste */}
                    <div className="space-y-3">
                      <Label className="text-white flex items-center gap-2">
                        <Contrast className="h-4 w-4" />
                        Contraste: {settings.contrast.toFixed(1)}
                      </Label>
                      <Slider
                        value={[settings.contrast]}
                        onValueChange={([value]) => saveSettings({ ...settings, contrast: value })}
                        min={0.8}
                        max={1.5}
                        step={0.1}
                        className="w-full"
                      />
                    </div>

                    {/* Vitesse de lecture */}
                    <div className="space-y-3">
                      <Label className="text-white flex items-center gap-2">
                        <Gauge className="h-4 w-4" />
                        Vitesse audio: {settings.speechRate.toFixed(1)}x
                      </Label>
                      <Slider
                        value={[settings.speechRate]}
                        onValueChange={([value]) => saveSettings({ ...settings, speechRate: value })}
                        min={0.5}
                        max={2}
                        step={0.1}
                        className="w-full"
                      />
                    </div>

                    {/* Volume audio */}
                    <div className="space-y-3">
                      <Label className="text-white flex items-center gap-2">
                        <Volume2 className="h-4 w-4" />
                        Volume audio: {Math.round(settings.speechVolume * 100)}%
                      </Label>
                      <Slider
                        value={[settings.speechVolume]}
                        onValueChange={([value]) => saveSettings({ ...settings, speechVolume: value })}
                        min={0}
                        max={1}
                        step={0.1}
                        className="w-full"
                      />
                    </div>

                    {/* Sélection de la voix */}
                    <div className="space-y-3">
                      <Label className="text-white">Voix de lecture</Label>
                      <Select
                        value={settings.speechVoice}
                        onValueChange={(value) => saveSettings({ ...settings, speechVoice: value })}
                      >
                        <SelectTrigger className="bg-navy-medium text-white border-primary/30">
                          <SelectValue placeholder="Voix par défaut" />
                        </SelectTrigger>
                        <SelectContent className="bg-navy-medium text-white border-primary/30">
                          <SelectItem value="default">Voix par défaut</SelectItem>
                          {availableVoices.map((voice) => (
                            <SelectItem key={voice.name} value={voice.name}>
                              {voice.name} ({voice.lang})
                              {voice.default && " ⭐"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Police dyslexie */}
                    <div className="flex items-center justify-between">
                      <Label className="text-white">Police dyslexie</Label>
                      <Switch
                        checked={settings.dyslexicFont}
                        onCheckedChange={(checked) => saveSettings({ ...settings, dyslexicFont: checked })}
                      />
                    </div>

                    {/* Contraste élevé */}
                    <div className="flex items-center justify-between">
                      <Label className="text-white">Contraste élevé</Label>
                      <Switch
                        checked={settings.highContrast}
                        onCheckedChange={(checked) => saveSettings({ ...settings, highContrast: checked })}
                      />
                    </div>

                    {/* Bouton lecture audio */}
                    <Button
                      className="w-full bg-primary hover:bg-primary/90"
                      onClick={() => {
                        if (isSpeaking) {
                          stopSpeaking();
                        } else {
                          readPage();
                        }
                      }}
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="h-4 w-4 mr-2" />
                          Arrêter la lecture
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 mr-2" />
                          Lire la page
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              </motion.div>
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
                  onClick={() => setShowPanel(!showPanel)}
                  aria-label="Ouvrir les paramètres d'accessibilité"
                  aria-expanded={showPanel}
                >
                  <Settings className="h-7 w-7 text-white" />
                </Button>
              </motion.div>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Paramètres d'accessibilité</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );

  return createPortal(content, document.body);
};

export default AccessibilityButton;
