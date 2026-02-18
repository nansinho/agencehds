import whyChoose from "@/assets/why-choose.jpg";
import { getExperienceNumber } from "@/utils/experienceCalculator";

const WhyChooseSection = () => {
  return (
    <section className="py-32 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Image */}
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-xl">
              <img
                src={whyChoose}
                alt="Équipe de professionnels discutant stratégie digitale - Agence HDS, expertise web depuis 2014"
                className="w-full h-[500px] object-cover"
                loading="lazy"
              />
            </div>
          </div>

          {/* Content */}
          <div className="space-y-6">
            <div>
              <span className="text-navy-dark text-sm font-bold uppercase tracking-wider bg-primary/10 px-3 py-1 rounded-md">
                POURQUOI NOUS CHOISIR
              </span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-extrabold text-navy-dark leading-tight">
              Pourquoi Choisir{" "}
              <span className="text-gradient font-extrabold">l'Agence HDS</span>
            </h2>

            <p className="text-gray-600 text-lg leading-relaxed">
              Nous combinons créativité, technologie et stratégie pour offrir des expériences digitales exceptionnelles. Notre équipe d'experts est dédiée à faire prospérer votre entreprise dans le paysage numérique.
            </p>

            <p className="text-gray-600 leading-relaxed">
              Avec plus d'une décennie d'expérience et des centaines de projets réussis, nous savons ce qu'il faut pour faire ressortir votre marque. Nous ne construisons pas simplement des sites web et des applications – nous créons des expériences digitales qui génèrent de vrais résultats.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-6">
              <div>
                <div className="text-3xl font-bold text-navy-dark">{getExperienceNumber()}</div>
                <div className="text-gray-600">Années d'Expérience</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-navy-dark">500+</div>
                <div className="text-gray-600">Projets Réalisés</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseSection;
