import { useEffect, useState } from "react";

const RobotsTxt = () => {
  const [robotsContent, setRobotsContent] = useState<string>("");

  useEffect(() => {
    generateRobotsTxt();
  }, []);

  const generateRobotsTxt = () => {
    const baseUrl = window.location.origin;
    const isProduction = baseUrl.includes('agencehds.fr');

    let robotsTxt = `# Robots.txt pour Agence HDS
# ${baseUrl}

`;

    if (isProduction) {
      // En production : autoriser tous les bots
      robotsTxt += `# Autoriser tous les bots sur les pages publiques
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
      // En staging/dev : bloquer tous les bots
      robotsTxt += `# Environnement de développement - bloquer l'indexation
User-agent: *
Disallow: /

`;
    }

    robotsTxt += `# Crawl-delay pour éviter la surcharge
Crawl-delay: 1`;

    setRobotsContent(robotsTxt);
  };

  // Set proper content type for text
  useEffect(() => {
    if (robotsContent) {
      // Replace page content with raw text
      document.open();
      document.write(`<pre style="font-family: monospace; white-space: pre-wrap;">${robotsContent}</pre>`);
      document.close();
    }
  }, [robotsContent]);

  return (
    <pre style={{ 
      padding: '20px', 
      backgroundColor: '#1e1e1e', 
      color: '#d4d4d4',
      fontFamily: 'monospace',
      fontSize: '14px',
      overflow: 'auto',
      maxWidth: '100vw'
    }}>
      {robotsContent || 'Génération du robots.txt...'}
    </pre>
  );
};

export default RobotsTxt;
