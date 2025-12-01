export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  technologies: string[];
  icon: string;
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "ecommerce-wordpress",
    name: "E-commerce WordPress",
    description: "Site e-commerce complet avec WooCommerce",
    category: "e-commerce",
    technologies: ["WordPress", "WooCommerce", "PHP", "MySQL", "Stripe"],
    icon: "🛍️"
  },
  {
    id: "webapp-react",
    name: "Application Web React",
    description: "Application web moderne avec React et TypeScript",
    category: "web-app",
    technologies: ["React", "TypeScript", "Tailwind CSS", "Supabase", "Node.js"],
    icon: "⚛️"
  },
  {
    id: "saas-nextjs",
    name: "Plateforme SaaS",
    description: "Plateforme SaaS complète avec authentification et paiements",
    category: "saas",
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Stripe", "OpenAI"],
    icon: "🚀"
  },
  {
    id: "landing-page",
    name: "Landing Page",
    description: "Page de destination optimisée pour la conversion",
    category: "marketing",
    technologies: ["React", "Tailwind CSS", "TypeScript"],
    icon: "📄"
  },
  {
    id: "blog-cms",
    name: "Blog avec CMS",
    description: "Blog moderne avec système de gestion de contenu",
    category: "blog",
    technologies: ["WordPress", "PHP", "MySQL"],
    icon: "📝"
  },
  {
    id: "mobile-pwa",
    name: "Application Mobile PWA",
    description: "Application mobile progressive multi-plateformes",
    category: "mobile",
    technologies: ["React", "TypeScript", "PWA", "Supabase"],
    icon: "📱"
  },
  {
    id: "api-backend",
    name: "API Backend",
    description: "API REST complète avec authentification",
    category: "backend",
    technologies: ["Node.js", "PostgreSQL", "Supabase"],
    icon: "🔌"
  },
  {
    id: "ai-chatbot",
    name: "Chatbot IA",
    description: "Chatbot intelligent avec OpenAI",
    category: "ai",
    technologies: ["React", "TypeScript", "OpenAI", "Supabase"],
    icon: "🤖"
  }
];

export const getTemplateByCategory = (category: string): ProjectTemplate[] => {
  return PROJECT_TEMPLATES.filter(t => t.category === category);
};

export const getTemplateById = (id: string): ProjectTemplate | undefined => {
  return PROJECT_TEMPLATES.find(t => t.id === id);
};
