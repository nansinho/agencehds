-- Drop the existing insert policy
DROP POLICY IF EXISTS "Anyone can insert quote requests" ON public.quote_requests;

-- Create a proper insert policy for anonymous users
CREATE POLICY "Anyone can insert quote requests" 
ON public.quote_requests 
FOR INSERT 
TO public
WITH CHECK (true);