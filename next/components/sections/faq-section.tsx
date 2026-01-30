"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    question: "Combien coute la creation d'un site web ?",
    answer: "Nos tarifs commencent a partir de 390 EUR pour un site one page et peuvent aller jusqu'a plusieurs milliers d'euros pour des projets plus complexes. Chaque projet est unique, nous etablissons un devis personnalise apres avoir evalue vos besoins.",
  },
  {
    question: "Quel est le delai de realisation ?",
    answer: "Le delai depend de la complexite du projet. Un site vitrine peut etre livre en 2-3 semaines, tandis qu'un e-commerce ou une application plus complexe peut necessiter 1-2 mois. Nous vous communiquons un planning precis des le debut du projet.",
  },
  {
    question: "Qu'est-ce qui est inclus dans la maintenance ?",
    answer: "Notre maintenance inclut l'hebergement securise, les mises a jour de securite, les sauvegardes quotidiennes, le monitoring 24/7, et le support technique. Des options supplementaires comme le SEO continu ou les modifications sont disponibles.",
  },
  {
    question: "Comment fonctionne l'integration de l'IA ?",
    answer: "Nous integrons des fonctionnalites IA comme les chatbots intelligents, l'optimisation SEO automatisee, la personnalisation du contenu et l'analyse predictive. Ces outils permettent d'automatiser des taches et d'ameliorer l'experience utilisateur.",
  },
  {
    question: "Proposez-vous des solutions e-commerce ?",
    answer: "Oui, nous proposons des solutions e-commerce completes avec WooCommerce ou des developpements sur mesure. Nos boutiques incluent le paiement securise, la gestion des stocks, et peuvent integrer des fonctionnalites IA pour les recommandations produits.",
  },
  {
    question: "Travaillez-vous avec des clients partout en France ?",
    answer: "Absolument ! Bien que nous soyons bases a Aix-en-Provence, nous travaillons avec des clients dans toute la France et a l'international. Nos outils de communication modernes nous permettent de collaborer efficacement a distance.",
  },
]

export function FAQSection() {
  return (
    <section className="py-32 section-dark">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            FAQ
          </span>
          <h2 className="mt-4 text-4xl md:text-5xl font-extrabold text-white leading-tight">
            Questions <span className="text-gradient">Frequentes</span>
          </h2>
          <p className="mt-6 text-gray-400 max-w-2xl mx-auto">
            Retrouvez les reponses aux questions les plus courantes sur nos services.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-navy-medium border border-navy-light rounded-lg px-6"
              >
                <AccordionTrigger className="text-white hover:text-primary text-left py-6">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-400 pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
