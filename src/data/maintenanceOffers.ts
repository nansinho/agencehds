export interface MaintenanceOffer {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  monthlyPrice6Months: number;
  monthlyPrice12Months: number;
  monthlyPrice24Months: number;
  features: string[];
  popular?: boolean;
  categories: ("IA" | "WordPress" | "Tous")[];
}

export interface HourlyPackage {
  id: string;
  name: string;
  hours: number;
  pricePerHour: number;
  totalPrice: number;
  validity: string;
  features: string[];
  discount?: number;
  popular?: boolean;
}

export const maintenanceOffers: MaintenanceOffer[] = [
  {
    id: "maintenance_wordpress",
    name: "Maintenance WordPress",
    description: "Pack complet tout-en-un",
    monthlyPrice: 200,
    monthlyPrice6Months: 200,
    monthlyPrice12Months: 180,
    monthlyPrice24Months: 160,
    popular: true,
    categories: ["WordPress"],
    features: [
      "Mises à jour WordPress/plugins",
      "Backup quotidien automatique",
      "Monitoring 24/7 avec alertes",
      "Sécurité renforcée + Firewall",
      "Optimisation performances",
      "Support prioritaire par email",
      "5h d'assistance/mois incluses",
      "Certificat SSL premium",
      "Protection anti-spam",
      "Rapports mensuels détaillés",
      "CDN + Cache avancé"
    ]
  },
  {
    id: "maintenance_ia",
    name: "Maintenance IA",
    description: "Pack complet spécialisé IA",
    monthlyPrice: 249,
    monthlyPrice6Months: 249,
    monthlyPrice12Months: 224,
    monthlyPrice24Months: 199,
    categories: ["IA"],
    features: [
      "Monitoring IA 24/7",
      "Mise à jour modèles IA",
      "Optimisation coûts API",
      "Backup quotidien",
      "Support spécialisé IA",
      "4h d'assistance/mois incluses",
      "Analytics IA avancés",
      "Fine-tuning modèles",
      "Rapports performance détaillés",
      "Optimisation prompts",
      "Veille technologique IA"
    ]
  }
];

export const hourlyPackages: HourlyPackage[] = [
  {
    id: "pack_5h",
    name: "Pack Découverte",
    hours: 5,
    pricePerHour: 65,
    totalPrice: 325,
    validity: "3 mois",
    features: [
      "Aide technique",
      "Petites modifications",
      "Formation de base",
      "Support personnalisé"
    ]
  },
  {
    id: "pack_10h",
    name: "Pack Assistance",
    hours: 10,
    pricePerHour: 60,
    totalPrice: 600,
    validity: "6 mois",
    discount: 8,
    features: [
      "Support technique complet",
      "Modifications moyennes",
      "Formation avancée",
      "Conseil stratégique",
      "Documentation fournie"
    ]
  },
  {
    id: "pack_20h",
    name: "Pack Evolution",
    hours: 20,
    pricePerHour: 55,
    totalPrice: 1100,
    validity: "6 mois",
    discount: 15,
    popular: true,
    features: [
      "Support technique prioritaire",
      "Développements importants",
      "Formation sur-mesure",
      "Conseil stratégique avancé",
      "Documentation complète",
      "Planification projets"
    ]
  },
  {
    id: "pack_50h",
    name: "Pack Croissance",
    hours: 50,
    pricePerHour: 50,
    totalPrice: 2500,
    validity: "12 mois",
    discount: 21,
    features: [
      "Support dédié",
      "Développements majeurs",
      "Formation équipe complète",
      "Consulting stratégique",
      "Documentation exhaustive",
      "Gestion de projet",
      "Suivi personnalisé"
    ]
  }
];

export const BASE_HOURLY_RATE = 70;
