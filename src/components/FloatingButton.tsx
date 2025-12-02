import { createPortal } from "react-dom";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

const FloatingButton = () => {
  const buttonElement = (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        left: "24px",
        zIndex: 999999,
      }}
    >
      <Button
        size="icon"
        className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 shadow-2xl border-2 border-white/20"
        aria-label="Bouton flottant"
      >
        <Settings className="h-7 w-7 text-white" />
      </Button>
    </div>
  );

  return createPortal(buttonElement, document.body);
};

export default FloatingButton;
