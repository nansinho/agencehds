import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Composant qui scroll automatiquement en haut de la page lors du changement de route
 * Améliore l'UX et le SEO en assurant que chaque page démarre en haut
 */
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll instantané en haut de la page
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant" as ScrollBehavior,
    });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
