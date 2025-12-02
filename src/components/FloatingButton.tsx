import { useEffect } from "react";

const FloatingButton = () => {
  useEffect(() => {
    let panelOpen = false;
    let fontSize = parseInt(localStorage.getItem('accessibility-fontSize') || '16');
    let lineHeight = parseFloat(localStorage.getItem('accessibility-lineHeight') || '1.6');
    
    // Appliquer les paramètres sauvegardés
    document.documentElement.style.fontSize = `${fontSize}px`;
    document.body.style.lineHeight = `${lineHeight}`;
    
    // Créer un conteneur isolé
    const container = document.createElement("div");
    container.id = "accessibility-widget-root";
    container.style.setProperty("all", "initial", "important");
    container.style.setProperty("position", "fixed", "important");
    container.style.setProperty("bottom", "0", "important");
    container.style.setProperty("left", "0", "important");
    container.style.setProperty("z-index", "2147483647", "important");
    container.style.setProperty("pointer-events", "none", "important");
    
    // Créer le bouton
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Accessibilité");
    button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
    
    button.style.setProperty("all", "initial", "important");
    button.style.setProperty("position", "absolute", "important");
    button.style.setProperty("bottom", "24px", "important");
    button.style.setProperty("left", "24px", "important");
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
    button.style.setProperty("pointer-events", "auto", "important");
    button.style.setProperty("font-family", "system-ui, sans-serif", "important");
    
    // Créer le panneau
    const panel = document.createElement("div");
    panel.style.setProperty("all", "initial", "important");
    panel.style.setProperty("position", "absolute", "important");
    panel.style.setProperty("bottom", "100px", "important");
    panel.style.setProperty("left", "24px", "important");
    panel.style.setProperty("width", "320px", "important");
    panel.style.setProperty("background", "hsl(215 35% 12%)", "important");
    panel.style.setProperty("border", "1px solid hsl(174 100% 40% / 0.3)", "important");
    panel.style.setProperty("border-radius", "0.75rem", "important");
    panel.style.setProperty("padding", "24px", "important");
    panel.style.setProperty("box-shadow", "0 20px 25px -5px rgb(0 0 0 / 0.3)", "important");
    panel.style.setProperty("display", "none", "important");
    panel.style.setProperty("color", "white", "important");
    panel.style.setProperty("pointer-events", "auto", "important");
    panel.style.setProperty("font-family", "system-ui, sans-serif", "important");
    
    panel.innerHTML = `
      <div>
        <h3 style="font-size: 18px; font-weight: bold; margin: 0 0 16px 0;">⚙️ Accessibilité</h3>
        
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px;">
            Taille du texte: <span id="font-size-val">${fontSize}</span>px
          </label>
          <input 
            type="range" 
            id="font-size" 
            min="14" 
            max="24" 
            value="${fontSize}" 
            style="width: 100%;"
          >
        </div>
        
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px;">
            Espacement: <span id="line-height-val">${lineHeight.toFixed(1)}</span>
          </label>
          <input 
            type="range" 
            id="line-height" 
            min="1.2" 
            max="2.5" 
            step="0.1" 
            value="${lineHeight}" 
            style="width: 100%;"
          >
        </div>
      </div>
    `;
    
    container.appendChild(button);
    container.appendChild(panel);
    document.body.appendChild(container);
    
    // Event listener pour la taille du texte
    const fontSizeInput = document.getElementById('font-size') as HTMLInputElement;
    fontSizeInput?.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      fontSize = parseInt(val);
      document.getElementById('font-size-val')!.textContent = val;
      document.documentElement.style.fontSize = `${fontSize}px`;
      localStorage.setItem('accessibility-fontSize', val);
    });
    
    // Event listener pour l'espacement des lignes
    const lineHeightInput = document.getElementById('line-height') as HTMLInputElement;
    lineHeightInput?.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      lineHeight = parseFloat(val);
      document.getElementById('line-height-val')!.textContent = lineHeight.toFixed(1);
      document.body.style.lineHeight = `${lineHeight}`;
      localStorage.setItem('accessibility-lineHeight', val);
    });
    
    button.onclick = () => {
      panelOpen = !panelOpen;
      panel.style.setProperty("display", panelOpen ? "block" : "none", "important");
    };
    
    return () => {
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    };
  }, []);

  return null;
};

export default FloatingButton;
