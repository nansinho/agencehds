-- Drop the restrictive INSERT policy
DROP POLICY IF EXISTS "Anyone can insert quote requests" ON public.quote_requests;

-- Create a PERMISSIVE INSERT policy that allows anyone to insert
CREATE POLICY "Anyone can insert quote requests" 
ON public.quote_requests 
FOR INSERT 
TO public
WITH CHECK (true);