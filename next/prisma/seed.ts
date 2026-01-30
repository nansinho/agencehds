import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Services
  const services = [
    {
      slug: 'creation-site-web',
      name: 'Creation de Site Web',
      description: 'Sites vitrines modernes et performants propulses par l\'IA. Design responsive, SEO optimise et chatbot intelligent inclus.',
      icon: 'Code',
      features: ['Design sur-mesure', 'SEO IA automatise', 'Chatbot inclus', 'Analytics avances', 'Hebergement securise'],
      order: 1,
    },
    {
      slug: 'e-commerce',
      name: 'E-commerce',
      description: 'Boutiques en ligne completes avec WooCommerce ou solutions sur mesure. Paiement securise, gestion des stocks et marketing automation.',
      icon: 'ShoppingCart',
      features: ['Paiement securise', 'Gestion stocks IA', 'Recommandations produits', 'Multi-devises', 'Marketing automation'],
      order: 2,
    },
    {
      slug: 'applications-ia',
      name: 'Applications IA',
      description: 'Integration d\'intelligence artificielle dans vos projets : chatbots, automatisation, analyse predictive et personnalisation.',
      icon: 'Bot',
      features: ['Chatbots intelligents', 'Automatisation', 'Analyse predictive', 'Personnalisation'],
      order: 3,
    },
    {
      slug: 'design-ui-ux',
      name: 'Design UI/UX',
      description: 'Conception d\'interfaces utilisateur intuitives et engageantes. Maquettes, prototypes et tests utilisateurs.',
      icon: 'Layout',
      features: ['Maquettes Figma', 'Prototypes interactifs', 'Tests utilisateurs', 'Design system'],
      order: 4,
    },
    {
      slug: 'seo',
      name: 'SEO & Referencement',
      description: 'Optimisez votre visibilite sur Google avec notre expertise SEO. Audit, strategie et suivi des performances.',
      icon: 'Search',
      features: ['Audit SEO complet', 'Strategie de contenu', 'Optimisation technique', 'Suivi positions'],
      order: 5,
    },
    {
      slug: 'wordpress',
      name: 'WordPress',
      description: 'Sites WordPress professionnels, optimises et securises. Themes sur mesure et plugins personnalises.',
      icon: 'FileCode',
      features: ['Themes sur mesure', 'Plugins custom', 'Securite renforcee', 'Maintenance incluse'],
      order: 6,
    },
  ]

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: service,
    })
  }
  console.log('Services seeded')

  // Offers
  const offers = [
    {
      slug: 'wordpress-onepage',
      name: 'One Page WordPress',
      description: 'Site d\'une page moderne et impactant',
      setupPrice: 390,
      monthlyPrice: 15,
      category: 'WordPress',
      features: ['1 page responsive', 'SEO basique', 'Hebergement inclus', 'SSL gratuit', 'Support technique'],
      order: 1,
    },
    {
      slug: 'vitrine-ia',
      name: 'Site Vitrine IA',
      description: 'Solution intelligente et evolutive',
      setupPrice: 990,
      monthlyPrice: 69,
      category: 'IA',
      features: ['Design responsive sur-mesure', 'SEO IA automatise', 'Chatbot IA inclus', 'Analytics IA', 'Hebergement securise', 'Support prioritaire'],
      recommended: true,
      order: 2,
    },
    {
      slug: 'wordpress-vitrine',
      name: 'Site Vitrine WordPress',
      description: 'Site professionnel classique',
      setupPrice: 990,
      monthlyPrice: 25,
      category: 'WordPress',
      features: ['10 a 13 pages', 'Design responsive premium', 'Blog integre', 'SEO optimise avance', 'Formulaires de contact', 'Support technique'],
      order: 3,
    },
    {
      slug: 'ecommerce-ia',
      name: 'E-commerce IA',
      description: 'Boutique intelligente et evolutive',
      setupPrice: 1890,
      monthlyPrice: 99,
      category: 'IA',
      features: ['Design e-commerce sur-mesure', 'Recommandations IA', 'Chatbot commerce IA', 'Prediction de stock IA', 'Personnalisation client', 'Marketing automation'],
      order: 4,
    },
    {
      slug: 'wordpress-ecommerce',
      name: 'E-commerce WordPress',
      description: 'Boutique WooCommerce complete',
      setupPrice: 2100,
      monthlyPrice: 49,
      category: 'WordPress',
      features: ['20-25 pages + 50 produits', 'WooCommerce optimise', 'Paiement securise multi-devises', 'Gestion stocks avancee', 'SEO e-commerce professionnel', 'Integration livraison'],
      order: 5,
    },
    {
      slug: 'reservation-direct',
      name: 'Site de Reservation',
      description: 'Reservation en direct',
      setupPrice: 1490,
      monthlyPrice: 79,
      category: 'Reservation',
      features: ['Calendrier en temps reel', 'Gestion des disponibilites', 'Paiement en ligne securise', 'Confirmation automatique', 'Interface mobile responsive', 'Rappels SMS/Email'],
      order: 6,
    },
  ]

  for (const offer of offers) {
    await prisma.offer.upsert({
      where: { slug: offer.slug },
      update: offer,
      create: offer,
    })
  }
  console.log('Offers seeded')

  // Cities
  const cities = [
    { slug: 'aix-en-provence', name: 'Aix-en-Provence', region: 'PACA', department: 'Bouches-du-Rhone', population: 145000, featured: true },
    { slug: 'marseille', name: 'Marseille', region: 'PACA', department: 'Bouches-du-Rhone', population: 870000, featured: true },
    { slug: 'nice', name: 'Nice', region: 'PACA', department: 'Alpes-Maritimes', population: 340000, featured: true },
    { slug: 'toulon', name: 'Toulon', region: 'PACA', department: 'Var', population: 180000, featured: true },
    { slug: 'avignon', name: 'Avignon', region: 'PACA', department: 'Vaucluse', population: 92000, featured: true },
    { slug: 'montpellier', name: 'Montpellier', region: 'Occitanie', department: 'Herault', population: 290000, featured: true },
    { slug: 'cannes', name: 'Cannes', region: 'PACA', department: 'Alpes-Maritimes', population: 75000, featured: false },
    { slug: 'antibes', name: 'Antibes', region: 'PACA', department: 'Alpes-Maritimes', population: 75000, featured: false },
    { slug: 'frejus', name: 'Frejus', region: 'PACA', department: 'Var', population: 55000, featured: false },
    { slug: 'hyeres', name: 'Hyeres', region: 'PACA', department: 'Var', population: 56000, featured: false },
    { slug: 'nimes', name: 'Nimes', region: 'Occitanie', department: 'Gard', population: 150000, featured: true },
    { slug: 'arles', name: 'Arles', region: 'PACA', department: 'Bouches-du-Rhone', population: 53000, featured: false },
  ]

  for (const city of cities) {
    await prisma.city.upsert({
      where: { slug: city.slug },
      update: city,
      create: city,
    })
  }
  console.log('Cities seeded')

  // Site Settings
  const settings = [
    { key: 'site_name', value: 'Agence HDS' },
    { key: 'site_description', value: 'Agence de developpement web experte en creation de sites internet et solutions digitales sur mesure.' },
    { key: 'contact_email', value: 'contact@agencehds.fr' },
    { key: 'contact_phone', value: '+33 6 24 63 30 54' },
    { key: 'contact_address', value: 'Gardanne, 13120, France' },
  ]

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    })
  }
  console.log('Settings seeded')

  console.log('Database seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
