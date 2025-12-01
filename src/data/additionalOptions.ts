export interface AdditionalOption {
  id: string;
  name: string;
  description: string;
  setupPrice: number;
  monthlyPrice: number;
  categories: ("IA" | "WordPress" | "Réservation" | "Tous")[];
}

export const additionalOptions: AdditionalOption[] = [
  // Pack E-commerce (option premium)
  {
    id: "maintenance_ecommerce_pack",
    name: "Pack E-commerce Premium",
    description: "Monitoring transactions + gestion stock + optimisations boutique",
    setupPrice: 0,
    monthlyPrice: 150,
    categories: ["WordPress", "IA"]
  },
  
  // Services de développement (ponctuels)
  {
    id: "new_page_creation",
    name: "Création page",
    description: "Nouvelle page personnalisée (200€/page)",
    setupPrice: 200,
    monthlyPrice: 0,
    categories: ["Tous"]
  },
  {
    id: "custom_plugin",
    name: "Plugin personnalisé",
    description: "Développement plugin sur-mesure (800€)",
    setupPrice: 800,
    monthlyPrice: 0,
    categories: ["WordPress"]
  },
  {
    id: "custom_feature",
    name: "Fonctionnalité personnalisée",
    description: "Développement feature sur-mesure (à partir de 500€)",
    setupPrice: 500,
    monthlyPrice: 0,
    categories: ["Tous"]
  },
  
  // Packs d'heures supplémentaires
  {
    id: "extra_hours_5",
    name: "+5h d'assistance",
    description: "5 heures d'assistance supplémentaires par mois",
    setupPrice: 0,
    monthlyPrice: 300,
    categories: ["Tous"]
  },
  {
    id: "extra_hours_10",
    name: "+10h d'assistance",
    description: "10 heures d'assistance supplémentaires par mois",
    setupPrice: 0,
    monthlyPrice: 550,
    categories: ["Tous"]
  },
  {
    id: "extra_hours_20",
    name: "+20h d'assistance",
    description: "20 heures d'assistance supplémentaires par mois",
    setupPrice: 0,
    monthlyPrice: 1000,
    categories: ["Tous"]
  },
  
  // Services premium
  {
    id: "dedicated_support",
    name: "Support dédié 24/7",
    description: "Hotline téléphonique + réponse garantie sous 1h",
    setupPrice: 0,
    monthlyPrice: 150,
    categories: ["Tous"]
  },
  {
    id: "sla_premium",
    name: "SLA Premium 99.9%",
    description: "Garantie de disponibilité avec compensation",
    setupPrice: 0,
    monthlyPrice: 100,
    categories: ["Tous"]
  },
  
  // Options spécifiques IA
  {
    id: "blog_ia",
    name: "Blog IA",
    description: "Blog avec articles générés par IA",
    setupPrice: 0,
    monthlyPrice: 50,
    categories: ["IA"]
  },
  {
    id: "multilingual_ia",
    name: "Multi-langue IA",
    description: "Site multilingue avec traduction IA",
    setupPrice: 0,
    monthlyPrice: 40,
    categories: ["IA"]
  },
  {
    id: "newsletter_ia",
    name: "Newsletter IA",
    description: "Campagnes email automatisées",
    setupPrice: 0,
    monthlyPrice: 40,
    categories: ["IA"]
  },
  {
    id: "social_media_ia",
    name: "Réseaux Sociaux IA",
    description: "Gestion automatique des posts",
    setupPrice: 0,
    monthlyPrice: 60,
    categories: ["IA"]
  },
  {
    id: "chatbot_advanced",
    name: "Chatbot IA Avancé",
    description: "Assistant virtuel intelligent",
    setupPrice: 0,
    monthlyPrice: 80,
    categories: ["IA"]
  },
  
  
  // Options spécifiques Réservation
  {
    id: "booking_advanced",
    name: "Réservation Avancée",
    description: "Multi-ressources et tarification dynamique (sur devis)",
    setupPrice: 0,
    monthlyPrice: 0,
    categories: ["Réservation"]
  },
  {
    id: "channel_manager_plus",
    name: "Channel Manager Plus",
    description: "Connexion à plusieurs plateformes (sur devis)",
    setupPrice: 0,
    monthlyPrice: 0,
    categories: ["Réservation"]
  },
  {
    id: "revenue_management",
    name: "Revenue Management IA",
    description: "Prix dynamiques intelligents (sur devis)",
    setupPrice: 0,
    monthlyPrice: 0,
    categories: ["Réservation"]
  },
  {
    id: "guest_communication",
    name: "Communication Invités",
    description: "Messages automatiques et chatbot (sur devis)",
    setupPrice: 0,
    monthlyPrice: 0,
    categories: ["Réservation"]
  },
  {
    id: "review_management",
    name: "Gestion des Avis",
    description: "Collecte et réponse automatique (sur devis)",
    setupPrice: 0,
    monthlyPrice: 0,
    categories: ["Réservation"]
  }
];