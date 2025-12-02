import { useEffect } from "react";
import { createPortal } from "react-dom";

const FloatingButton = () => {
  useEffect(() => {
    // État
    let panelOpen = false;
    let settings = {
      fontSize: 16,
      lineHeight: 1.6,
      contrast: 1,
      dyslexicFont: false,
      speechRate: 0.9,
      speechVolume: 0.8,
      speechVoice: 'default',
      highContrast: false
    };
    
    // Charger les paramètres sauvegardés
    const saved = localStorage.getItem('accessibility-settings');
    if (saved) {
      settings = { ...settings, ...JSON.parse(saved) };
    }
    
    // Appliquer les paramètres
    const applySettings = () => {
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
      localStorage.setItem('accessibility-settings', JSON.stringify(settings));
    };
    
    applySettings();
    
    // Créer le panneau
    const panel = document.createElement("div");
    panel.style.cssText = `
      position: fixed !important;
      bottom: 100px !important;
      left: 24px !important;
      z-index: 9999999 !important;
      width: 320px;
      max-height: 80vh;
      overflow-y: auto;
      background: hsl(215 35% 12%);
      border: 1px solid hsl(174 100% 40% / 0.3);
      border-radius: 0.75rem;
      padding: 24px;
      box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.3);
      display: none;
      color: white;
    `;
    
    panel.innerHTML = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 18px; font-weight: bold; margin-bottom: 16px;">⚙️ Accessibilité</h3>
        
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px;">Taille du texte: <span id="font-size-val">${settings.fontSize}</span>px</label>
          <input type="range" id="font-size" min="14" max="24" value="${settings.fontSize}" style="width: 100%;">
        </div>
        
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px;">Espacement: <span id="line-height-val">${settings.lineHeight.toFixed(1)}</span></label>
          <input type="range" id="line-height" min="1.2" max="2.5" step="0.1" value="${settings.lineHeight}" style="width: 100%;">
        </div>
        
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px;">Contraste: <span id="contrast-val">${settings.contrast.toFixed(1)}</span></label>
          <input type="range" id="contrast" min="0.8" max="1.5" step="0.1" value="${settings.contrast}" style="width: 100%;">
        </div>
        
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px;">Vitesse audio: <span id="speech-rate-val">${settings.speechRate.toFixed(1)}</span>x</label>
          <input type="range" id="speech-rate" min="0.5" max="2" step="0.1" value="${settings.speechRate}" style="width: 100%;">
        </div>
        
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px;">Volume audio: <span id="volume-val">${Math.round(settings.speechVolume * 100)}</span>%</label>
          <input type="range" id="volume" min="0" max="1" step="0.1" value="${settings.speechVolume}" style="width: 100%;">
        </div>
        
        <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
          <label>Police dyslexie</label>
          <input type="checkbox" id="dyslexic-font" ${settings.dyslexicFont ? 'checked' : ''}>
        </div>
        
        <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
          <label>Contraste élevé</label>
          <input type="checkbox" id="high-contrast" ${settings.highContrast ? 'checked' : ''}>
        </div>
        
        <button id="read-page" style="width: 100%; padding: 12px; background: hsl(174 100% 40%); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 500;">
          🔊 Lire la page
        </button>
        
        <button id="reset-settings" style="width: 100%; padding: 8px; margin-top: 12px; background: transparent; color: hsl(215 20% 65%); border: none; cursor: pointer; font-size: 14px;">
          Réinitialiser
        </button>
      </div>
    `;
    
    document.body.appendChild(panel);
    
    // Event listeners
    document.getElementById('font-size')?.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      settings.fontSize = parseInt(val);
      document.getElementById('font-size-val')!.textContent = val;
      applySettings();
    });
    
    document.getElementById('line-height')?.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      settings.lineHeight = parseFloat(val);
      document.getElementById('line-height-val')!.textContent = parseFloat(val).toFixed(1);
      applySettings();
    });
    
    document.getElementById('contrast')?.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      settings.contrast = parseFloat(val);
      document.getElementById('contrast-val')!.textContent = parseFloat(val).toFixed(1);
      applySettings();
    });
    
    document.getElementById('speech-rate')?.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      settings.speechRate = parseFloat(val);
      document.getElementById('speech-rate-val')!.textContent = parseFloat(val).toFixed(1);
      applySettings();
    });
    
    document.getElementById('volume')?.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      settings.speechVolume = parseFloat(val);
      document.getElementById('volume-val')!.textContent = Math.round(parseFloat(val) * 100).toString();
      applySettings();
    });
    
    document.getElementById('dyslexic-font')?.addEventListener('change', (e) => {
      settings.dyslexicFont = (e.target as HTMLInputElement).checked;
      applySettings();
    });
    
    document.getElementById('high-contrast')?.addEventListener('change', (e) => {
      settings.highContrast = (e.target as HTMLInputElement).checked;
      applySettings();
    });
    
    document.getElementById('read-page')?.addEventListener('click', () => {
      const mainContent = document.querySelector('main');
      if (mainContent && 'speechSynthesis' in window) {
        const text = mainContent.innerText.replace(/\s+/g, ' ').trim().substring(0, 5000);
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fr-FR';
        utterance.rate = settings.speechRate;
        utterance.volume = settings.speechVolume;
        window.speechSynthesis.speak(utterance);
      }
    });
    
    document.getElementById('reset-settings')?.addEventListener('click', () => {
      settings = {
        fontSize: 16,
        lineHeight: 1.6,
        contrast: 1,
        dyslexicFont: false,
        speechRate: 0.9,
        speechVolume: 0.8,
        speechVoice: 'default',
        highContrast: false
      };
      applySettings();
      // Recharger le panneau
      panel.remove();
      location.reload();
    });
    
    // Créer le bouton
    const button = document.createElement("button");
    button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
    button.style.cssText = `
      position: fixed !important;
      bottom: 24px !important;
      left: 24px !important;
      z-index: 9999999 !important;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: hsl(174 100% 40%);
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    `;
    
    button.onclick = () => {
      panelOpen = !panelOpen;
      panel.style.display = panelOpen ? 'block' : 'none';
    };
    
    button.onmouseover = () => {
      button.style.transform = "scale(1.05)";
    };
    
    button.onmouseout = () => {
      button.style.transform = "scale(1)";
    };
    
    // Ajouter directement au body avec priorité maximale
    const container = document.createElement("div");
    container.id = "accessibility-floating-button-root";
    container.style.cssText = `
      position: fixed !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
      top: 0 !important;
      pointer-events: none !important;
      z-index: 2147483647 !important;
    `;
    
    const buttonWrapper = document.createElement("div");
    buttonWrapper.style.cssText = `
      position: fixed !important;
      bottom: 24px !important;
      left: 24px !important;
      pointer-events: auto !important;
      z-index: 2147483647 !important;
    `;
    
    buttonWrapper.appendChild(button);
    container.appendChild(buttonWrapper);
    container.appendChild(panel);
    
    document.body.appendChild(container);
    
    return () => {
      if (container.parentNode) {
        document.body.removeChild(container);
      }
    };
  }, []);

  return null;
};

export default FloatingButton;
