-- Fix the SECURITY DEFINER view issue by making it SECURITY INVOKER
DROP VIEW IF EXISTS public.blog_comments_public;

CREATE VIEW public.blog_comments_public 
WITH (security_invoker = true)
AS
SELECT id, post_id, author_name, content, status, created_at, updated_at
FROM public.blog_comments 
WHERE status = 'approved';

-- Grant access to the view
GRANT SELECT ON public.blog_comments_public TO anon, authenticated;