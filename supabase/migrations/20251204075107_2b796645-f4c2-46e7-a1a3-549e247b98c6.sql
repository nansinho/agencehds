-- Étape 1: Supprimer TOUTES les politiques INSERT existantes
DROP POLICY IF EXISTS "Allow anonymous insert quote requests" ON public.quote_requests;
DROP POLICY IF EXISTS "Anyone can insert quote requests" ON public.quote_requests;
DROP POLICY IF EXISTS "public_quote_insert" ON public.quote_requests;
DROP POLICY IF EXISTS "public_quote_insert_v2" ON public.quote_requests;

-- Étape 2: Créer une nouvelle politique INSERT PERMISSIVE avec un nom unique
CREATE POLICY "public_quote_insert_v3" 
ON public.quote_requests 
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Étape 3: Réappliquer explicitement les privilèges de table
GRANT INSERT ON public.quote_requests TO anon;
GRANT INSERT ON public.quote_requests TO authenticated;

-- Étape 4: Forcer le rechargement du cache de schéma PostgREST
COMMENT ON TABLE public.quote_requests IS 'Quote requests table - RLS policy updated v3 - allows anonymous inserts';