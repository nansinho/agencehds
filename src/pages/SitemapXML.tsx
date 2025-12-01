import { useEffect } from "react";

const SitemapXML = () => {
  useEffect(() => {
    // Redirect to the edge function that generates the XML sitemap
    const sitemapUrl = `https://hqjyxnjrcbrmklzidkqy.supabase.co/functions/v1/generate-sitemap`;
    window.location.replace(sitemapUrl);
  }, []);

  return (
    <div className="min-h-screen bg-navy-dark flex items-center justify-center">
      <div className="text-center">
        <p className="text-white text-lg">Redirection vers le sitemap XML...</p>
      </div>
    </div>
  );
};

export default SitemapXML;
