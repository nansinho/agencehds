import { Lightbulb, MessageSquare, Settings, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const WorkProcessSection = () => {
  const steps = [
    {
      icon: MessageSquare,
      title: "Briefing",
      description: "Nous commençons par comprendre vos objectifs, défis et vision à travers des discussions détaillées.",
      color: "bg-blue-500",
    },
    {
      icon: Lightbulb,
      title: "Idée",
      description: "Notre équipe propose des solutions créatives et développe des concepts stratégiques adaptés à vos besoins.",
      color: "bg-green-500",
    },
    {
      icon: Settings,
      title: "Traitement",
      description: "Nous donnons vie aux idées grâce à un design méticuleux, un développement et une assurance qualité.",
      color: "bg-purple-500",
    },
    {
      icon: CheckCircle,
      title: "Finalisation",
      description: "Touches finales, tests et lancement pour garantir que tout dépasse les attentes.",
      color: "bg-orange-500",
    },
  ];

  return (
    <section className="py-32 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <span className="text-navy-dark text-sm font-bold uppercase tracking-wider bg-primary/10 px-3 py-1 rounded-md">
            NOTRE PROCESSUS
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-navy-dark mt-4 leading-tight">
            Comment <span className="text-gradient font-extrabold">Travaillons</span>-nous ?
          </h2>
          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
            Notre processus éprouvé garantit que chaque projet est livré dans les délais, dans le budget et dépasse les attentes.
          </p>
        </div>

        {/* Process Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div 
              key={index}
              className="text-center space-y-4 group"
              whileHover={{ y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div 
                className={`w-20 h-20 ${step.color} rounded-2xl flex items-center justify-center mx-auto`}
                whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
                transition={{ duration: 0.5 }}
              >
                <step.icon className="text-white" size={36} />
              </motion.div>
              <h3 className="text-2xl font-bold text-navy-dark">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WorkProcessSection;
