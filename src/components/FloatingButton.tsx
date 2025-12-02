import { useEffect } from "react";

const FloatingButton = () => {
  useEffect(() => {
    // Créer le bouton
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Accessibilité");
    button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
    
    button.style.setProperty("position", "fixed", "important");
    button.style.setProperty("bottom", "24px", "important");
    button.style.setProperty("left", "24px", "important");
    button.style.setProperty("z-index", "2147483647", "important");
    button.style.setProperty("width", "64px", "important");
    button.style.setProperty("height", "64px", "important");
    button.style.setProperty("border-radius", "50%", "important");
    button.style.setProperty("background", "hsl(174 100% 40%)", "important");
    button.style.setProperty("color", "white", "important");
    button.style.setProperty("border", "2px solid rgba(255, 255, 255, 0.2)", "important");
    button.style.setProperty("box-shadow", "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)", "important");
    button.style.setProperty("cursor", "pointer", "important");
    button.style.setProperty("display", "flex", "important");
    button.style.setProperty("align-items", "center", "important");
    button.style.setProperty("justify-content", "center", "important");
    button.style.setProperty("transition", "transform 0.2s", "important");
    
    button.onclick = () => {
      alert("Panneau d'accessibilité - à venir");
    };
    
    button.onmouseover = () => {
      button.style.setProperty("transform", "scale(1.05)", "important");
    };
    
    button.onmouseout = () => {
      button.style.setProperty("transform", "scale(1)", "important");
    };
    
    document.body.appendChild(button);
    
    return () => {
      if (button.parentNode) {
        button.parentNode.removeChild(button);
      }
    };
  }, []);

  return null;
};

export default FloatingButton;
