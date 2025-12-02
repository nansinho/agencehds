import { useState, useEffect } from "react";
import { Settings } from "lucide-react";

const FloatingButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [lineHeight, setLineHeight] = useState(1.6);

  useEffect(() => {
    const savedFontSize = localStorage.getItem('accessibility-fontSize');
    const savedLineHeight = localStorage.getItem('accessibility-lineHeight');
    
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
  }, []);

  const handleFontSizeChange = (value: number) => {
    setFontSize(value);
    document.documentElement.style.fontSize = `${value}px`;
    localStorage.setItem('accessibility-fontSize', value.toString());
  };

  const handleLineHeightChange = (value: number) => {
    setLineHeight(value);
    document.body.style.lineHeight = `${value}`;
    localStorage.setItem('accessibility-lineHeight', value.toString());
  };

  return (
    <>
      <style>{`
        .accessibility-widget {
          position: fixed;
          bottom: 24px;
          left: 24px;
          z-index: 9999;
        }
        
        .accessibility-button {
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
          transition: transform 0.2s;
        }
        
        .accessibility-button:hover {
          transform: scale(1.05);
        }
        
        .accessibility-panel {
          position: fixed;
          bottom: 100px;
          left: 24px;
          width: 320px;
          background: hsl(215 35% 12%);
          border: 1px solid hsl(174 100% 40% / 0.3);
          border-radius: 0.75rem;
          padding: 24px;
          box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.3);
          color: white;
          z-index: 9999;
        }
        
        .accessibility-panel h3 {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 16px;
        }
        
        .accessibility-control {
          margin-bottom: 16px;
        }
        
        .accessibility-control label {
          display: block;
          margin-bottom: 8px;
        }
        
        .accessibility-control input[type="range"] {
          width: 100%;
        }
      `}</style>
      
      <div className="accessibility-widget">
        <button 
          className="accessibility-button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Accessibilité"
        >
          <Settings size={28} />
        </button>
        
        {isOpen && (
          <div className="accessibility-panel">
            <h3>⚙️ Accessibilité</h3>
            
            <div className="accessibility-control">
              <label>
                Taille du texte: {fontSize}px
              </label>
              <input 
                type="range" 
                min="14" 
                max="24" 
                value={fontSize}
                onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
              />
            </div>
            
            <div className="accessibility-control">
              <label>
                Espacement: {lineHeight.toFixed(1)}
              </label>
              <input 
                type="range" 
                min="1.2" 
                max="2.5" 
                step="0.1"
                value={lineHeight}
                onChange={(e) => handleLineHeightChange(parseFloat(e.target.value))}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default FloatingButton;
