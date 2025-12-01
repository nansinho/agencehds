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

  // Replace entire page with raw text
  useEffect(() => {
    if (robotsContent) {
      // Clear all HTML and write raw text
      const html = document.documentElement;
      html.innerHTML = '';
      
      const head = document.createElement('head');
      const meta = document.createElement('meta');
      meta.setAttribute('http-equiv', 'Content-Type');
      meta.setAttribute('content', 'text/plain; charset=utf-8');
      head.appendChild(meta);
      
      const body = document.createElement('body');
      body.style.margin = '0';
      body.style.padding = '20px';
      body.style.fontFamily = 'monospace';
      body.style.whiteSpace = 'pre-wrap';
      body.textContent = robotsContent;
      
      html.appendChild(head);
      html.appendChild(body);
    }
  }, [robotsContent]);

  if (!robotsContent) {
    return (
      <div style={{ 
        padding: '20px', 
        backgroundColor: '#1e1e1e', 
        color: '#d4d4d4',
        fontFamily: 'monospace'
      }}>
        Génération du robots.txt...
      </div>
    );
  }

  return null;
};

export default RobotsTxt;
