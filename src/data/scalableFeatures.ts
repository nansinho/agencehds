export interface ScalableFeature {
  id: string;
  name: string;
  description: string;
  price: number;
  monthlyPrice?: number; // Coût mensuel récurrent pour les fonctionnalités IA
  category: "vitrine" | "ecommerce" | "wordpress_onepage" | "wordpress_vitrine" | "wordpress_ecommerce";
  required?: boolean;
}

export const scalableFeatures: ScalableFeature[] = [
  // Features Vitrine IA
  {
    id: "vitrine_base",
    name: "Base (5 pages)",
    description: "Design responsive + SEO IA + Chatbot basique",
    price: 0,
    category: "vitrine",
    required: true
  },
  {
    id: "vitrine_pages_10",
    name: "10 pages",
    description: "Extension à 10 pages optimisées",
    price: 300,
    category: "vitrine"
  },
  {
    id: "vitrine_pages_20",
    name: "20 pages",
    description: "Extension à 20 pages optimisées",
    price: 800,
    category: "vitrine"
  },
  {
    id: "vitrine_pages_unlimited",
    name: "Pages illimitées",
    description: "Nombre de pages illimité",
    price: 1500,
    category: "vitrine"
  },
  {
    id: "vitrine_blog_ia",
    name: "Blog IA",
    description: "Blog avec génération de contenu IA (4 articles/mois)",
    price: 400,
    monthlyPrice: 50,
    category: "vitrine"
  },
  {
    id: "vitrine_multilang",
    name: "Multi-langue IA",
    description: "Site multilingue avec traduction IA (mises à jour continues)",
    price: 600,
    monthlyPrice: 30,
    category: "vitrine"
  },
  {
    id: "vitrine_newsletter",
    name: "Newsletter IA",
    description: "Campagnes email automatisées (génération mensuelle)",
    price: 500,
    monthlyPrice: 40,
    category: "vitrine"
  },
  {
    id: "vitrine_crm",
    name: "Intégration CRM",
    description: "Connexion avec votre CRM",
    price: 400,
    category: "vitrine"
  },
  {
    id: "vitrine_ab_testing",
    name: "A/B Testing IA",
    description: "Tests et optimisation automatique (analyse continue)",
    price: 700,
    monthlyPrice: 60,
    category: "vitrine"
  },
  {
    id: "vitrine_api",
    name: "API Personnalisée",
    description: "API sur-mesure pour intégrations",
    price: 800,
    category: "vitrine"
  },
  
  // Features E-commerce IA
  {
    id: "ecommerce_base",
    name: "Base (50 produits)",
    description: "Paiement sécurisé + Chatbot commerce + Recommandations IA",
    price: 0,
    monthlyPrice: 50, // Coût de base pour IA chatbot et recommandations
    category: "ecommerce",
    required: true
  },
  {
    id: "ecommerce_products_100",
    name: "100 produits",
    description: "Extension à 100 produits",
    price: 200,
    category: "ecommerce"
  },
  {
    id: "ecommerce_products_300",
    name: "300 produits",
    description: "Extension à 300 produits",
    price: 500,
    category: "ecommerce"
  },
  {
    id: "ecommerce_products_unlimited",
    name: "Produits illimités",
    description: "Nombre de produits illimité",
    price: 900,
    category: "ecommerce"
  },
  {
    id: "ecommerce_multicurrency",
    name: "Multi-devises",
    description: "Support de plusieurs devises",
    price: 300,
    category: "ecommerce"
  },
  {
    id: "ecommerce_multilang",
    name: "Multi-langue",
    description: "Boutique multilingue (traduction IA continue)",
    price: 600,
    monthlyPrice: 40,
    category: "ecommerce"
  },
  {
    id: "ecommerce_stock_prediction",
    name: "Prédiction Stock IA",
    description: "Gestion intelligente des stocks (analyse continue)",
    price: 400,
    monthlyPrice: 70,
    category: "ecommerce"
  },
  {
    id: "ecommerce_marketing",
    name: "Marketing Automation",
    description: "Campagnes marketing automatisées (génération mensuelle)",
    price: 500,
    monthlyPrice: 80,
    category: "ecommerce"
  },
  {
    id: "ecommerce_ab_testing",
    name: "A/B Testing IA",
    description: "Tests et optimisation produits (analyse continue)",
    price: 700,
    monthlyPrice: 60,
    category: "ecommerce"
  },
  {
    id: "ecommerce_crm",
    name: "CRM Intégré",
    description: "Gestion relation client complète",
    price: 600,
    category: "ecommerce"
  },
  {
    id: "ecommerce_api",
    name: "API Personnalisée",
    description: "API sur-mesure pour intégrations",
    price: 800,
    category: "ecommerce"
  },
  {
    id: "ecommerce_analytics",
    name: "Analytics Prédictive",
    description: "Tableaux de bord prédictifs avancés (traitement continu)",
    price: 500,
    monthlyPrice: 90,
    category: "ecommerce"
  },

  // Features WordPress One Page
  {
    id: "wp_onepage_base",
    name: "Base One Page",
    description: "1 page responsive + SEO basique",
    price: 0,
    category: "wordpress_onepage",
    required: true
  },
  {
    id: "wp_onepage_animations",
    name: "Animations avancées",
    description: "Effets visuels et animations personnalisées",
    price: 150,
    category: "wordpress_onepage"
  },
  {
    id: "wp_onepage_forms",
    name: "Formulaires avancés",
    description: "Formulaires de contact personnalisés",
    price: 100,
    category: "wordpress_onepage"
  },
  {
    id: "wp_onepage_multilang",
    name: "Multi-langue",
    description: "Support multilingue",
    price: 200,
    category: "wordpress_onepage"
  },

  // Features WordPress Vitrine
  {
    id: "wp_vitrine_base",
    name: "Base (5 pages)",
    description: "Design responsive + SEO + Blog",
    price: 0,
    category: "wordpress_vitrine",
    required: true
  },
  {
    id: "wp_vitrine_pages_10",
    name: "10 pages",
    description: "Extension à 10 pages",
    price: 250,
    category: "wordpress_vitrine"
  },
  {
    id: "wp_vitrine_pages_20",
    name: "20 pages",
    description: "Extension à 20 pages optimisées",
    price: 500,
    category: "wordpress_vitrine"
  },
  {
    id: "wp_vitrine_custom_design",
    name: "Design sur-mesure premium",
    description: "Maquettes personnalisées professionnelles",
    price: 600,
    category: "wordpress_vitrine"
  },
  {
    id: "wp_vitrine_multilang",
    name: "Multi-langue",
    description: "Site multilingue professionnel (WPML)",
    price: 350,
    category: "wordpress_vitrine"
  },
  {
    id: "wp_vitrine_seo_advanced",
    name: "SEO Avancé Pro",
    description: "Optimisation SEO complète + Audit",
    price: 450,
    category: "wordpress_vitrine"
  },
  {
    id: "wp_vitrine_analytics",
    name: "Analytics Pro",
    description: "Google Analytics + Tracking avancé + Rapports",
    price: 300,
    category: "wordpress_vitrine"
  },

  // Features WordPress E-commerce
  {
    id: "wp_ecommerce_base",
    name: "Base (50 produits)",
    description: "WooCommerce optimisé + Paiement sécurisé multi-devises",
    price: 0,
    category: "wordpress_ecommerce",
    required: true
  },
  {
    id: "wp_ecommerce_products_100",
    name: "100 produits",
    description: "Extension à 100 produits",
    price: 250,
    category: "wordpress_ecommerce"
  },
  {
    id: "wp_ecommerce_products_300",
    name: "300 produits",
    description: "Extension à 300 produits",
    price: 500,
    category: "wordpress_ecommerce"
  },
  {
    id: "wp_ecommerce_products_unlimited",
    name: "Produits illimités",
    description: "Nombre de produits illimité",
    price: 800,
    category: "wordpress_ecommerce"
  },
  {
    id: "wp_ecommerce_multicurrency",
    name: "Multi-devises avancé",
    description: "Support de plusieurs devises avec conversion automatique",
    price: 300,
    category: "wordpress_ecommerce"
  },
  {
    id: "wp_ecommerce_multilang",
    name: "Multi-langue",
    description: "Boutique multilingue complète",
    price: 450,
    category: "wordpress_ecommerce"
  },
  {
    id: "wp_ecommerce_booking",
    name: "Système de réservation",
    description: "Réservation de produits/services avec calendrier",
    price: 400,
    category: "wordpress_ecommerce"
  },
  {
    id: "wp_ecommerce_subscriptions",
    name: "Abonnements",
    description: "Gestion d'abonnements récurrents WooCommerce",
    price: 450,
    category: "wordpress_ecommerce"
  },
  {
    id: "wp_ecommerce_advanced_seo",
    name: "SEO E-commerce Pro",
    description: "Optimisation SEO produits + Rich Snippets",
    price: 400,
    category: "wordpress_ecommerce"
  },
  {
    id: "wp_ecommerce_crm",
    name: "CRM Intégré",
    description: "Gestion relation client avancée",
    price: 500,
    category: "wordpress_ecommerce"
  }
];
