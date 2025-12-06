-- Fix 1: Create a secure view for public blog comments (excludes author_email)
CREATE VIEW public.blog_comments_public AS
SELECT id, post_id, author_name, content, status, created_at, updated_at
FROM public.blog_comments 
WHERE status = 'approved';

-- Grant access to the view
GRANT SELECT ON public.blog_comments_public TO anon, authenticated;

-- Drop the old permissive policy that exposes emails
DROP POLICY IF EXISTS "Anyone can view approved comments" ON public.blog_comments;

-- Create new policy that only allows admins to see full comment data (including emails)
CREATE POLICY "Only admins can view all comment fields"
ON public.blog_comments
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));