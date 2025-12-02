import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

const FloatingButton = () => {
  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        .floating-btn {
          position: fixed;
          bottom: 24px;
          left: 24px;
          z-index: 999999;
        }
      `}} />
      
      <div className="floating-btn">
        <Button
          size="icon"
          className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 shadow-2xl border-2 border-white/20"
          aria-label="Bouton flottant"
        >
          <Settings className="h-7 w-7 text-white" />
        </Button>
      </div>
    </>
  );
};

export default FloatingButton;
