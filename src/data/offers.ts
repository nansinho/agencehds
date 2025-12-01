export interface Offer {
  id: string;
  name: string;
  description: string;
  setupPrice: number;
  monthlyPrice: number;
  features: string[];
  recommended?: boolean;
  category: "IA" | "WordPress" | "Réservation";
}

export const offers: Offer[] = [
  // Sites Vitrine IA Scalable
  {
    id: "vitrine_ia_scalable",
    name: "Site Vitrine IA",
    description: "Solution intelligente et évolutive",
    setupPrice: 990,
    monthlyPrice: 69,
    category: "IA",
    features: [
      "Design responsive sur-mesure",
      "SEO IA automatisé",
      "Chatbot IA inclus",
      "Analytics IA",
      "Hébergement sécurisé",
      "Support prioritaire",
      "Scalable selon vos besoins",
      "Jusqu'à 3990€ selon fonctionnalités"
    ],
    recommended: true
  },
  
  // E-commerce IA Scalable
  {
    id: "ecommerce_ia_scalable",
    name: "E-commerce IA",
    description: "Boutique intelligente et évolutive",
    setupPrice: 1890,
    monthlyPrice: 99,
    category: "IA",
    features: [
      "Design e-commerce sur-mesure",
      "Recommandations IA",
      "Chatbot commerce IA",
      "Prédiction de stock IA",
      "Personnalisation client",
      "Marketing automation",
      "Analytics prédictive",
      "Scalable jusqu'à 3990€"
    ]
  },
  
  // WordPress Offers Scalables
  {
    id: "wordpress_onepage_scalable",
    name: "One Page WordPress",
    description: "Site d'une page moderne et impactant - Scalable",
    setupPrice: 390,
    monthlyPrice: 15,
    features: [
      "1 page responsive",
      "SEO basique",
      "Hébergement inclus",
      "SSL gratuit",
      "Support technique",
      "+ Options personnalisables"
    ],
    category: "WordPress"
  },
  {
    id: "wordpress_vitrine_scalable",
    name: "Site Vitrine WordPress",
    description: "Site vitrine professionnel - Scalable jusqu'à 2490€",
    setupPrice: 990,
    monthlyPrice: 25,
    features: [
      "Base 10 à 13 pages",
      "Design responsive premium",
      "Blog intégré",
      "SEO optimisé avancé",
      "Formulaires de contact",
      "Support technique prioritaire",
      "+ Fonctionnalités évolutives"
    ],
    category: "WordPress",
    recommended: true
  },
  {
    id: "wordpress_ecommerce_scalable",
    name: "E-commerce WordPress",
    description: "Boutique WooCommerce complète - Scalable jusqu'à 3990€",
    setupPrice: 2100,
    monthlyPrice: 49,
    features: [
      "Base 20 à 25 pages + 50 produits",
      "WooCommerce optimisé premium",
      "Paiement sécurisé multi-devises",
      "Gestion stocks avancée",
      "SEO e-commerce professionnel",
      "Intégration livraison",
      "+ Extensions et fonctionnalités sur-mesure"
    ],
    category: "WordPress"
  },
  
  // Réservation Direct
  {
    id: "reservation_direct_start",
    name: "Site de Réservation Direct",
    description: "Réservation en direct sans channel manager",
    setupPrice: 1490,
    monthlyPrice: 79,
    category: "Réservation",
    features: [
      "Calendrier en temps réel",
      "Gestion des disponibilités",
      "Paiement en ligne sécurisé",
      "Confirmation automatique",
      "Interface mobile responsive",
      "Rappels SMS/Email automatiques",
      "❌ Pas de connexion Booking.com",
      "❌ Pas de connexion Airbnb",
      "❌ Pas de connexion Expedia",
      "Support technique"
    ]
  },
  {
    id: "reservation_channel_manager",
    name: "Site de Réservation + Channel Manager",
    description: "Intégration avec solutions existantes (Smoobu, Superhôte, etc.)",
    setupPrice: 2390,
    monthlyPrice: 129,
    category: "Réservation",
    features: [
      "Toutes fonctionnalités Direct",
      "Intégration Smoobu",
      "Intégration Superhôte",
      "Intégration autres channel managers",
      "Synchronisation automatique",
      "Gestion multi-canaux centralisée",
      "Revenue management",
      "Support premium 24/7"
    ]
  },
  {
    id: "reservation_complete_custom",
    name: "Système Complet Réservation",
    description: "Site + Channel Manager sur mesure - Solution tout maison",
    setupPrice: 4990,
    monthlyPrice: 179,
    category: "Réservation",
    features: [
      "Site de réservation complet",
      "Channel Manager sur mesure",
      "Création de votre propre solution",
      "Intégrations personnalisées",
      "Développement spécifique",
      "Fonctionnalités illimitées",
      "Architecture scalable",
      "Formation complète",
      "Support dédié prioritaire"
    ]
  }
];
