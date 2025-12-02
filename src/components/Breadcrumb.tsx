import { ChevronRight, Home } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";

interface BreadcrumbItem {
  label: string;
  path: string;
}

const Breadcrumb = () => {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  // Map des noms de routes pour un affichage plus propre
  const routeNames: { [key: string]: string } = {
    services: "Services",
    tarifs: "Tarifs",
    about: "À Propos",
    "a-propos": "À Propos",
    contact: "Contact",
    commander: "Commander",
    "commander-heures": "Commander des Heures",
    "commander-maintenance": "Commander une Maintenance",
    projets: "Projets",
    blog: "Blog",
    admin: "Administration",
    "client-dashboard": "Espace Client",
    ville: "Villes",
    "villes-couvertes": "Villes Couvertes",
    sitemap: "Plan du Site",
    login: "Connexion",
    "client-login": "Connexion Client",
  };

  // Ne pas afficher sur la page d'accueil
  if (location.pathname === "/") return null;

  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Accueil", path: "/" },
  ];

  let currentPath = "";
  pathnames.forEach((pathname) => {
    currentPath += `/${pathname}`;
    // Capitaliser proprement les slugs dynamiques
    const label = routeNames[pathname] || 
      pathname
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    breadcrumbs.push({
      label,
      path: currentPath,
    });
  });

  // Générer le JSON-LD pour les breadcrumbs (format préféré par Google)
  const jsonLdBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((breadcrumb, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": breadcrumb.label,
      "item": `https://agencehds.fr${breadcrumb.path}`
    }))
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(jsonLdBreadcrumb)}
        </script>
      </Helmet>
      
      <nav 
        aria-label="Fil d'Ariane" 
        className="bg-navy-dark border-b border-navy-light"
      >
        <div className="container mx-auto px-4 py-3">
          <motion.ol
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center flex-wrap gap-2 text-sm"
          >
            {breadcrumbs.map((breadcrumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              const isFirst = index === 0;

              return (
                <li
                  key={breadcrumb.path}
                  className="flex items-center gap-2"
                >
                  {!isFirst && (
                    <ChevronRight className="w-4 h-4 text-gray-500" aria-hidden="true" />
                  )}
                  
                  {isLast ? (
                    <span
                      className="text-primary font-medium"
                      aria-current="page"
                    >
                      {breadcrumb.label}
                    </span>
                  ) : (
                    <Link
                      to={breadcrumb.path}
                      className="text-gray-400 hover:text-primary transition-colors flex items-center gap-1 group"
                    >
                      {isFirst && (
                        <Home className="w-4 h-4 group-hover:scale-110 transition-transform" aria-hidden="true" />
                      )}
                      <span>{breadcrumb.label}</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </motion.ol>
        </div>
      </nav>
    </>
  );
};

export default Breadcrumb;
