import { ChevronRight, Home } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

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
    contact: "Contact",
    commander: "Commander",
    "commander-heures": "Commander Heures",
    "commander-maintenance": "Commander Maintenance",
    projets: "Projets",
    blog: "Blog",
    admin: "Administration",
    "client-dashboard": "Dashboard Client",
  };

  // Ne pas afficher sur la page d'accueil
  if (location.pathname === "/") return null;

  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Accueil", path: "/" },
  ];

  let currentPath = "";
  pathnames.forEach((pathname) => {
    currentPath += `/${pathname}`;
    breadcrumbs.push({
      label: routeNames[pathname] || pathname.charAt(0).toUpperCase() + pathname.slice(1),
      path: currentPath,
    });
  });

  return (
    <nav 
      aria-label="Fil d'Ariane" 
      className="bg-navy-dark border-b border-navy-light"
      itemScope 
      itemType="https://schema.org/BreadcrumbList"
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
                itemProp="itemListElement"
                itemScope
                itemType="https://schema.org/ListItem"
              >
                {!isFirst && (
                  <ChevronRight className="w-4 h-4 text-gray-500" aria-hidden="true" />
                )}
                
                {isLast ? (
                  <>
                    <span
                      className="text-primary font-medium"
                      itemProp="name"
                      aria-current="page"
                    >
                      {breadcrumb.label}
                    </span>
                    <link itemProp="item" href={`https://agencehds.fr${breadcrumb.path}`} />
                  </>
                ) : (
                  <>
                    <Link
                      to={breadcrumb.path}
                      className="text-gray-400 hover:text-primary transition-colors flex items-center gap-1 group"
                    >
                      {isFirst && (
                        <Home className="w-4 h-4 group-hover:scale-110 transition-transform" aria-hidden="true" />
                      )}
                      <span itemProp="name">{breadcrumb.label}</span>
                    </Link>
                    <link itemProp="item" href={`https://agencehds.fr${breadcrumb.path}`} />
                  </>
                )}
                
                <meta itemProp="position" content={String(index + 1)} />
              </li>
            );
          })}
        </motion.ol>
      </div>
    </nav>
  );
};

export default Breadcrumb;
