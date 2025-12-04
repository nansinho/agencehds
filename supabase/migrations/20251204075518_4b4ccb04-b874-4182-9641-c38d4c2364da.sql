-- Supprimer la politique restrictive
DROP POLICY IF EXISTS "public_quote_insert_v3" ON public.quote_requests;

-- Créer une politique PERMISSIVE explicitement
CREATE POLICY "allow_public_insert_quotes" 
ON public.quote_requests 
AS PERMISSIVE
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Forcer le rafraîchissement du cache
NOTIFY pgrst, 'reload schema';