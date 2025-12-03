-- Drop existing INSERT policy
DROP POLICY IF EXISTS "Anyone can insert quote requests" ON public.quote_requests;

-- Create new INSERT policy that explicitly allows anonymous and authenticated users
CREATE POLICY "Allow anonymous insert quote requests" 
ON public.quote_requests 
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);