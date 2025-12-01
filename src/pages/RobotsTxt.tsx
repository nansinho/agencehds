import { useEffect, useState } from "react";

const RobotsTxt = () => {
  const [robotsContent, setRobotsContent] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRobotsTxt();
  }, []);

  const fetchRobotsTxt = async () => {
    try {
      const response = await fetch('https://hqjyxnjrcbrmklzidkqy.supabase.co/functions/v1/generate-robots');
      const txt = await response.text();
      setRobotsContent(txt);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching robots.txt:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        fontFamily: 'monospace'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🤖</div>
          <p style={{ color: '#666' }}>Génération du robots.txt...</p>
        </div>
      </div>
    );
  }

  return (
    <pre style={{
      margin: 0,
      padding: '20px',
      backgroundColor: '#ffffff',
      color: '#333',
      fontFamily: 'Consolas, Monaco, "Courier New", monospace',
      fontSize: '13px',
      lineHeight: '1.6',
      overflow: 'auto',
      whiteSpace: 'pre',
    }}>
      {robotsContent}
    </pre>
  );
};

export default RobotsTxt;
