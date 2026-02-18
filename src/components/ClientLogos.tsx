import logoLovable from "@/assets/logo-lovable.svg";
import logoWoocommerce from "@/assets/logo-woocommerce.svg";
import logoGoogleAnalytics from "@/assets/logo-google-analytics.svg";
import logoHostinger from "@/assets/logo-hostinger.svg";
import logoLitespeed from "@/assets/logo-litespeed.svg";

const ClientLogos = () => {
  const clients = [
    { name: "Lovable", logo: logoLovable },
    { name: "WooCommerce", logo: logoWoocommerce },
    { name: "Google Analytics", logo: logoGoogleAnalytics },
    { name: "Hostinger", logo: logoHostinger },
    { name: "LiteSpeed", logo: logoLitespeed },
  ];

  return (
    <section className="py-16 bg-background overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="relative">
          <div className="flex animate-scroll">
            {/* Premier ensemble de logos */}
            {clients.map((client, index) => (
              <div
                key={`first-${index}`}
                className="flex items-center justify-center px-8 h-24 min-w-[200px]"
              >
                <img
                  src={client.logo}
                  alt={`Logo ${client.name} - Partenaire technologique Agence HDS`}
                  className="max-h-16 max-w-full object-contain brightness-0"
                  style={{ filter: 'brightness(0) saturate(100%) invert(48%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(94%) contrast(90%)' }}
                />
              </div>
            ))}
            {/* Duplication pour boucle infinie */}
            {clients.map((client, index) => (
              <div
                key={`second-${index}`}
                className="flex items-center justify-center px-8 h-24 min-w-[200px]"
              >
                <img
                  src={client.logo}
                  alt={`Logo ${client.name} - Partenaire technologique Agence HDS`}
                  className="max-h-16 max-w-full object-contain brightness-0"
                  style={{ filter: 'brightness(0) saturate(100%) invert(48%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(94%) contrast(90%)' }}
                />
              </div>
            ))}
            {/* Troisième duplication pour fluidité */}
            {clients.map((client, index) => (
              <div
                key={`third-${index}`}
                className="flex items-center justify-center px-8 h-24 min-w-[200px]"
              >
                <img
                  src={client.logo}
                  alt={`Logo ${client.name} - Partenaire technologique Agence HDS`}
                  className="max-h-16 max-w-full object-contain brightness-0"
                  style={{ filter: 'brightness(0) saturate(100%) invert(48%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(94%) contrast(90%)' }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }
        
        .animate-scroll {
          animation: scroll 20s linear infinite;
        }
        
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
};

export default ClientLogos;
