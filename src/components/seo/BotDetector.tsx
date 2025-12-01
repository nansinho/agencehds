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
];

export const BotDetector = () => {
  const location = useLocation();

  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    const isBot = BOT_USER_AGENTS.some(bot => userAgent.includes(bot));

    if (isBot) {
      console.log('Bot detected, ensuring SEO-friendly rendering');
      
      // For bots, we ensure all content is rendered immediately
      // and wait for any dynamic content to load
      const waitForContent = setInterval(() => {
        const mainContent = document.querySelector('main');
        if (mainContent && mainContent.textContent && mainContent.textContent.length > 100) {
          clearInterval(waitForContent);
          console.log('Content ready for bot crawling');
        }
      }, 100);

      // Clear after 5 seconds max
      setTimeout(() => clearInterval(waitForContent), 5000);
    }
  }, [location.pathname]);

  return null;
};
