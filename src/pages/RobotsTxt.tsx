import { useEffect } from "react";

const RobotsTxt = () => {
  useEffect(() => {
    generateAndDisplayRobotsTxt();
  }, []);

  const generateAndDisplayRobotsTxt = () => {
    const baseUrl = window.location.origin;
    const isProduction = baseUrl.includes('agencehds.fr');

    let robotsContent = `# Robots.txt pour Agence HDS
# ${baseUrl}

`;

    if (isProduction) {
      robotsContent += `# Autoriser tous les bots sur les pages publiques
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /admin-new/
Disallow: /login
Disallow: /auth
Disallow: /client-login
Disallow: /client-dashboard/
Disallow: /security-settings/

# Bots spécifiques
User-agent: Googlebot
Allow: /
Disallow: /admin/
Disallow: /client-dashboard/

User-agent: Bingbot
Allow: /
Disallow: /admin/
Disallow: /client-dashboard/

User-agent: Twitterbot
Allow: /

User-agent: facebookexternalhit
Allow: /

# Sitemap
Sitemap: ${baseUrl}/sitemap.xml

`;
    } else {
      robotsContent += `# Environnement de développement - bloquer l'indexation
User-agent: *
Disallow: /

`;
    }

    robotsContent += `# Crawl-delay pour éviter la surcharge
Crawl-delay: 1`;

    // Remplacer complètement le document par le texte
    document.open();
    document.write(`<pre style="margin: 0; padding: 20px; font-family: monospace; white-space: pre-wrap;">${robotsContent}</pre>`);
    document.close();
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0f172a',
      color: '#e2e8f0',
      fontFamily: 'monospace',
      padding: '20px'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🤖</div>
        <p>Génération du robots.txt...</p>
        <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>
          En production: https://agencehds.fr/robots.txt
        </p>
      </div>
    </div>
  );
};

export default RobotsTxt;
