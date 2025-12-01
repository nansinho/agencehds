import { useEffect } from "react";

const SitemapXML = () => {
  useEffect(() => {
    // Redirect to edge function that serves pure XML
    window.location.replace('https://hqjyxnjrcbrmklzidkqy.supabase.co/functions/v1/generate-sitemap');
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0f172a',
      color: '#e2e8f0',
      fontFamily: 'monospace'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚙️</div>
        <p>Génération du sitemap XML...</p>
      </div>
    </div>
  );
};

export default SitemapXML;
