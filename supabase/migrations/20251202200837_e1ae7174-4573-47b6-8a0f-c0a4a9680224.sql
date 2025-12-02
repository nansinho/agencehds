-- Drop the existing insert policy
DROP POLICY IF EXISTS "Anyone can insert quote requests" ON public.quote_requests;

-- Create a PERMISSIVE insert policy for anonymous users
CREATE POLICY "Anyone can insert quote requests" 
ON public.quote_requests 
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);