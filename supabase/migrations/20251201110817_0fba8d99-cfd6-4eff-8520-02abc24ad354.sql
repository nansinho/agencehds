-- Drop the dangerous RLS policy that allows everyone to see all orders
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;

-- Drop the policy that allows everyone to read analytics events
DROP POLICY IF EXISTS "Anyone can read analytics events" ON public.analytics_events;

-- The existing policies are already correct:
-- "Clients can view their orders" uses client_access properly
-- "Admins can view all orders" is appropriate
-- "Admins can view analytics" is the correct admin access