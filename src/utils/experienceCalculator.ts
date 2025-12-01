/**
 * Calcule automatiquement les années d'expérience depuis l'année de démarrage
 * Année de démarrage: 2014 (pour avoir 11 ans en 2025)
 */
export const calculateYearsOfExperience = (): number => {
  const startYear = 2014;
  const currentYear = new Date().getFullYear();
  return currentYear - startYear;
};

/**
 * Retourne le texte formaté des années d'expérience
 * Ex: "11+ années"
 */
export const getExperienceText = (): string => {
  const years = calculateYearsOfExperience();
  return `${years}+ années`;
};

/**
 * Retourne juste le nombre avec le +
 * Ex: "11+"
 */
export const getExperienceNumber = (): string => {
  const years = calculateYearsOfExperience();
  return `${years}+`;
};
