-- Table pour stocker les pages services localisées
CREATE TABLE public.service_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type TEXT NOT NULL,
  service_name TEXT NOT NULL,
  city_name TEXT NOT NULL,
  city_slug TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  meta_title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  contenu TEXT NOT NULL,
  hero_image TEXT,
  keywords TEXT[],
  faq JSONB DEFAULT '[]'::jsonb,
  statut TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index pour performance
CREATE INDEX idx_service_pages_slug ON public.service_pages(slug);
CREATE INDEX idx_service_pages_statut ON public.service_pages(statut);
CREATE INDEX idx_service_pages_city ON public.service_pages(city_slug);
CREATE INDEX idx_service_pages_type ON public.service_pages(service_type);

-- RLS policies
ALTER TABLE public.service_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage service pages"
  ON public.service_pages FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Public can view published service pages"
  ON public.service_pages FOR SELECT
  USING (statut = 'published');

-- Trigger pour updated_at
CREATE TRIGGER update_service_pages_updated_at
  BEFORE UPDATE ON public.service_pages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();