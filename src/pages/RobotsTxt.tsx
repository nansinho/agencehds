import { useEffect } from "react";

const RobotsTxt = () => {
  useEffect(() => {
    // Redirect to the edge function that generates robots.txt dynamically
    const robotsUrl = `https://hqjyxnjrcbrmklzidkqy.supabase.co/functions/v1/generate-robots`;
    window.location.replace(robotsUrl);
  }, []);

  return (
    <div className="min-h-screen bg-navy-dark flex items-center justify-center">
      <div className="text-center">
        <p className="text-white text-lg">Génération du fichier robots.txt...</p>
      </div>
    </div>
  );
};

export default RobotsTxt;
