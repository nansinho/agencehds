import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import DOMPurify from "dompurify";

/**
 * Page de prerendering pour les bots SEO
 * Cette page génère un HTML complet côté serveur pour l'indexation
 */
export const Prerender = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContent = async () => {
      const path = location.pathname.replace('/prerender', '');
      
      try {
        // Détecter le type de contenu basé sur le chemin
        if (path.startsWith('/blog/') && path !== '/blog') {
          // Article de blog
          const slug = path.replace('/blog/', '');
          const { data: post } = await supabase
            .from('blog_posts')
            .select('*')
            .eq('slug', slug)
            .eq('status', 'published')
            .single();
          
          if (post) {
            setContent({
              type: 'blog',
              data: post
            });
          }
        } else if (path.startsWith('/projet/')) {
          // Projet
          const slug = path.replace('/projet/', '');
          const { data: project } = await supabase
            .from('projects')
            .select('*')
            .eq('slug', slug)
            .single();
          
          if (project) {
            setContent({
              type: 'project',
              data: project
            });
          }
        } else {
          // Page statique
          setContent({
            type: 'static',
            path: path
          });
        }
      } catch (error) {
        console.error('Error loading content:', error);
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, [location]);

  // Rediriger les vrais utilisateurs vers la vraie page
  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    const isBot = ['googlebot', 'bingbot', 'slurp', 'duckduckbot', 'baiduspider', 'yandexbot', 'facebookexternalhit', 'twitterbot', 'linkedinbot', 'whatsapp'].some(bot => userAgent.includes(bot));
    
    if (!isBot) {
      // Pas un bot, rediriger vers la vraie page
      const realPath = location.pathname.replace('/prerender', '');
      navigate(realPath, { replace: true });
    }
  }, [location, navigate]);

  if (loading) {
    return (
      <div style={{ padding: '40px', fontFamily: 'Sora, sans-serif' }}>
        <p>Chargement...</p>
      </div>
    );
  }

  // Générer le HTML pré-rendu basé sur le type de contenu
  if (content?.type === 'blog' && content.data) {
    const post = content.data;
    return (
      <div style={{ fontFamily: 'Sora, sans-serif', maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
        <header style={{ background: '#1a1f2e', color: 'white', padding: '20px', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>{post.title}</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>{post.excerpt}</p>
          {post.category && <span style={{ background: '#3b82f6', padding: '5px 15px', borderRadius: '20px', fontSize: '0.9rem' }}>{post.category}</span>}
        </header>
        
        <main>
          <article dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }} style={{ lineHeight: 1.8, fontSize: '1.1rem' }} />
          
          {post.tags && Array.isArray(post.tags) && post.tags.length > 0 && (
            <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #e5e7eb' }}>
              <h3>Mots-clés</h3>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {post.tags.map((tag: string, i: number) => (
                  <span key={i} style={{ background: '#f3f4f6', padding: '5px 15px', borderRadius: '15px' }}>{tag}</span>
                ))}
              </div>
            </div>
          )}
        </main>
        
        <footer style={{ marginTop: '60px', padding: '20px', background: '#f9fafb', borderRadius: '8px' }}>
          <p><strong>Agence HDS</strong> - Création de sites web et développement digital</p>
          <p>Email: contact@agencehds.fr</p>
        </footer>
      </div>
    );
  }

  if (content?.type === 'project' && content.data) {
    const project = content.data;
    return (
      <div style={{ fontFamily: 'Sora, sans-serif', maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
        <header style={{ background: '#1a1f2e', color: 'white', padding: '20px', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>{project.title}</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>{project.short_description}</p>
          <span style={{ background: '#3b82f6', padding: '5px 15px', borderRadius: '20px', fontSize: '0.9rem' }}>{project.category}</span>
        </header>
        
        <main>
          <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(project.description) }} style={{ lineHeight: 1.8, fontSize: '1.1rem' }} />
          
          {project.technologies && Array.isArray(project.technologies) && project.technologies.length > 0 && (
            <div style={{ marginTop: '40px' }}>
              <h3>Technologies utilisées</h3>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {project.technologies.map((tech: string, i: number) => (
                  <span key={i} style={{ background: '#dbeafe', color: '#1e40af', padding: '5px 15px', borderRadius: '15px', fontWeight: 600 }}>{tech}</span>
                ))}
              </div>
            </div>
          )}
          
          {project.project_url && (
            <div style={{ marginTop: '30px' }}>
              <a href={project.project_url} style={{ background: '#3b82f6', color: 'white', padding: '12px 24px', borderRadius: '8px', textDecoration: 'none', display: 'inline-block' }}>
                Voir le projet →
              </a>
            </div>
          )}
        </main>
        
        <footer style={{ marginTop: '60px', padding: '20px', background: '#f9fafb', borderRadius: '8px' }}>
          <p><strong>Agence HDS</strong> - Portfolio de projets web</p>
          <p>Email: contact@agencehds.fr</p>
        </footer>
      </div>
    );
  }

  // Page statique par défaut
  return (
    <div style={{ fontFamily: 'Sora, sans-serif', maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <header style={{ background: '#1a1f2e', color: 'white', padding: '40px 20px', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Agence HDS</h1>
        <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>Agence digitale créative - Développement web avec IA</p>
      </header>
      
      <main>
        <section style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '20px' }}>Notre expertise</h2>
          <p style={{ lineHeight: 1.8, fontSize: '1.1rem', marginBottom: '15px' }}>
            Agence HDS est spécialisée dans la création de sites internet, d'applications web et de solutions digitales sur mesure.
            Notre expertise couvre WordPress, WooCommerce, React et les technologies web modernes avec intelligence artificielle.
          </p>
        </section>
        
        <section style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '1.8rem', marginBottom: '15px' }}>Nos Services</h3>
          <ul style={{ lineHeight: 1.8, fontSize: '1.1rem' }}>
            <li><strong>Création de Sites Web</strong> - Sites vitrine, e-commerce et applications web personnalisées</li>
            <li><strong>Développement WordPress & WooCommerce</strong> - Solutions e-commerce performantes et optimisées</li>
            <li><strong>Intelligence Artificielle</strong> - Intégration d'IA pour automatiser et améliorer vos processus</li>
            <li><strong>SEO & Référencement</strong> - Optimisation pour les moteurs de recherche</li>
            <li><strong>Maintenance & Support</strong> - Suivi technique et mises à jour régulières</li>
          </ul>
        </section>
        
        <section style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '1.8rem', marginBottom: '15px' }}>Technologies</h3>
          <p style={{ lineHeight: 1.8, fontSize: '1.1rem' }}>
            WordPress, WooCommerce, React, TypeScript, Supabase, Intelligence Artificielle, SEO, UI/UX Design
          </p>
        </section>
        
        <section>
          <h3 style={{ fontSize: '1.8rem', marginBottom: '15px' }}>Contact</h3>
          <p style={{ lineHeight: 1.8, fontSize: '1.1rem' }}>
            Email: contact@agencehds.fr<br />
            Demandez votre devis gratuit pour votre projet web.
          </p>
        </section>
      </main>
      
      <footer style={{ marginTop: '60px', padding: '20px', background: '#f9fafb', borderRadius: '8px' }}>
        <p>&copy; 2025 Agence HDS - Tous droits réservés</p>
      </footer>
    </div>
  );
};

export default Prerender;
