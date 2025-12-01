ALTER TABLE public.city_pages ADD CONSTRAINT check_statut CHECK (statut IN ('draft', 'published'));

CREATE INDEX idx_city_pages_slug ON public.city_pages(slug);
CREATE INDEX idx_city_pages_region ON public.city_pages(region);
CREATE INDEX idx_city_pages_departement ON public.city_pages(departement);
CREATE INDEX idx_city_pages_statut ON public.city_pages(statut);