import { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, ArrowRight } from "lucide-react"
import { prisma } from "@/lib/prisma"

export const metadata: Metadata = {
  title: "Blog",
  description: "Actualites, conseils et tendances du web et du digital. Decouvrez nos articles sur la creation de sites, le SEO, l'IA et le developpement web.",
}

// Exemple d'articles statiques (à remplacer par des données Prisma)
const posts = [
  {
    slug: "comment-choisir-son-agence-web",
    title: "Comment choisir son agence web en 2024 ?",
    excerpt: "Decouvrez les criteres essentiels pour choisir l'agence web qui correspond a vos besoins et a votre budget.",
    category: "Conseils",
    author: "Agence HDS",
    publishedAt: new Date("2024-01-15"),
    readingTime: 5,
  },
  {
    slug: "intelligence-artificielle-sites-web",
    title: "L'intelligence artificielle revolutionne les sites web",
    excerpt: "Comment l'IA transforme la creation et la gestion des sites internet : chatbots, personnalisation, SEO automatise.",
    category: "IA",
    author: "Agence HDS",
    publishedAt: new Date("2024-01-10"),
    readingTime: 7,
  },
  {
    slug: "seo-local-entreprises",
    title: "SEO local : le guide complet pour les entreprises",
    excerpt: "Optimisez votre visibilite locale sur Google avec nos conseils pratiques pour attirer des clients pres de chez vous.",
    category: "SEO",
    author: "Agence HDS",
    publishedAt: new Date("2024-01-05"),
    readingTime: 10,
  },
  {
    slug: "woocommerce-vs-shopify",
    title: "WooCommerce vs Shopify : quelle solution e-commerce choisir ?",
    excerpt: "Comparatif detaille des deux plateformes e-commerce les plus populaires pour vous aider a faire le bon choix.",
    category: "E-commerce",
    author: "Agence HDS",
    publishedAt: new Date("2023-12-20"),
    readingTime: 8,
  },
]

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
}

export default async function BlogPage() {
  return (
    <div className="pt-32 pb-20">
      {/* Hero */}
      <section className="container mx-auto px-4 mb-16">
        <div className="max-w-4xl">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            BLOG
          </span>
          <h1 className="mt-4 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
            Actualites & <span className="text-gradient">Conseils</span>
          </h1>
          <p className="mt-6 text-xl text-gray-400 max-w-2xl">
            Restez informe des dernieres tendances du web et decouvrez nos conseils pour reussir votre presence digitale.
          </p>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Card key={post.slug} className="bg-card border-border hover:border-primary/50 transition-all duration-300 group flex flex-col">
              <CardHeader>
                <Badge variant="secondary" className="w-fit mb-2">
                  {post.category}
                </Badge>
                <Link href={`/blog/${post.slug}`}>
                  <h2 className="text-xl font-bold text-white group-hover:text-primary transition-colors">
                    {post.title}
                  </h2>
                </Link>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-gray-400">{post.excerpt}</p>
              </CardContent>
              <CardFooter className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(post.publishedAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {post.readingTime} min
                  </span>
                </div>
                <Link href={`/blog/${post.slug}`}>
                  <Button variant="ghost" size="sm" className="group-hover:text-primary">
                    Lire
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="container mx-auto px-4 mt-20">
        <div className="bg-navy-medium border border-navy-light rounded-2xl p-12 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            Restez informe
          </h2>
          <p className="text-gray-400 mb-6 max-w-xl mx-auto">
            Abonnez-vous a notre newsletter pour recevoir nos derniers articles et conseils directement dans votre boite mail.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Votre email"
              className="flex-1 h-12 px-4 rounded-lg bg-background border border-input text-white placeholder:text-gray-500"
            />
            <Button className="h-12 bg-primary hover:bg-primary/90">
              S&apos;abonner
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
