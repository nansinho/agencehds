import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BOT_USER_AGENTS = [
  'googlebot',
  'bingbot',
  'slurp',
  'duckduckbot',
  'baiduspider',
  'yandexbot',
  'facebookexternalhit',
  'twitterbot',
  'linkedinbot',
  'whatsapp',
  'telegrambot',
];

export const AutoPrerender = () => {
  const location = useLocation();

  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    const isBot = BOT_USER_AGENTS.some(bot => userAgent.includes(bot));

    if (isBot) {
      console.log('[SEO Bot Detected] Preparing content for:', userAgent);
      
      // Attendre que tout le contenu soit chargé
      const waitForContent = setInterval(() => {
        const mainContent = document.querySelector('main');
        if (mainContent && mainContent.textContent && mainContent.textContent.length > 100) {
          clearInterval(waitForContent);
          console.log('[SEO Bot] Content ready for crawling');
          
          // Marquer la page comme prête pour le bot
          document.body.setAttribute('data-prerender-ready', 'true');
        }
      }, 100);

      // Timeout après 5 secondes
      setTimeout(() => {
        clearInterval(waitForContent);
        document.body.setAttribute('data-prerender-ready', 'true');
      }, 5000);
    }
  }, [location.pathname]);

  return null;
};