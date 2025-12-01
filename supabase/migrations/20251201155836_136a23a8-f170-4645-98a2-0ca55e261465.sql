CREATE TABLE public.city_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text NOT NULL,
  slug text UNIQUE NOT NULL,
  departement text NOT NULL,
  region text NOT NULL,
  code_postal text,
  contenu text NOT NULL,
  meta_title text NOT NULL,
  meta_description text NOT NULL,
  liens_externes jsonb DEFAULT '[]'::jsonb,
  statut text NOT NULL DEFAULT 'draft',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.city_pages ENABLE ROW LEVEL SECURITY;