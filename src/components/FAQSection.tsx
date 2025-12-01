import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQSection = () => {
  const faqs = [
    {
      question: "Qu'est-ce que l'Agence HDS ?",
      answer: "L'Agence HDS est une agence digitale créative spécialisée dans le développement web, les applications mobiles, le branding, le design UI/UX et le marketing digital. Nous aidons les entreprises à développer leur présence en ligne et à atteindre leurs objectifs digitaux.",
    },
    {
      question: "Quels avantages peut offrir l'Agence HDS ?",
      answer: "Nous fournissons des solutions digitales complètes incluant une visibilité en ligne accrue, un branding professionnel, des sites web et applications conviviaux, un engagement client amélioré, et des stratégies marketing basées sur les données qui génèrent de vrais résultats commerciaux.",
    },
    {
      question: "Combien de temps faut-il pour terminer un projet avec l'Agence HDS ?",
      answer: "Les délais de projet varient selon la portée et la complexité. Un site web typique prend 4-8 semaines, tandis que les applications plus complexes peuvent prendre 2-6 mois. Nous fournissons des délais détaillés lors de notre consultation initiale.",
    },
    {
      question: "Qu'est-ce que j'obtiens en travaillant avec l'Agence HDS ?",
      answer: "Vous obtenez une équipe d'experts dédiée, une communication transparente, des mises à jour régulières des progrès, des livrables de haute qualité, un support post-lancement, et un partenaire stratégique engagé dans votre succès. Nous fournissons également une documentation complète et une formation.",
    },
  ];

  return (
    <section className="py-32 bg-white">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-extrabold text-navy-dark leading-tight">
            Questions Fréquemment Posées
          </h2>
        </div>

        {/* FAQ Accordion */}
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index} 
              value={`item-${index}`}
              className="border border-gray-200 rounded-lg px-6 data-[state=open]:border-primary"
            >
              <AccordionTrigger className="text-left text-lg font-semibold text-navy-dark hover:text-primary">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQSection;
