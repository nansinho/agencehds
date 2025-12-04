-- Créer une fonction RPC pour l'insertion de devis (contourne RLS)
CREATE OR REPLACE FUNCTION public.create_quote_request(
  p_company_name TEXT,
  p_contact_name TEXT,
  p_contact_email TEXT,
  p_contact_phone TEXT DEFAULT NULL,
  p_website_url TEXT DEFAULT NULL,
  p_company_size TEXT DEFAULT NULL,
  p_offer_type TEXT DEFAULT NULL,
  p_offer_name TEXT DEFAULT NULL,
  p_selected_options JSONB DEFAULT '[]'::jsonb,
  p_project_description TEXT DEFAULT NULL,
  p_desired_deadline TEXT DEFAULT NULL,
  p_estimated_budget TEXT DEFAULT NULL,
  p_setup_price NUMERIC DEFAULT 0,
  p_monthly_price NUMERIC DEFAULT 0,
  p_total_estimate NUMERIC DEFAULT 0,
  p_referrer TEXT DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.quote_requests (
    company_name, contact_name, contact_email, contact_phone,
    website_url, company_size, offer_type, offer_name,
    selected_options, project_description, desired_deadline,
    estimated_budget, setup_price, monthly_price, total_estimate,
    referrer, user_agent, status, priority
  ) VALUES (
    p_company_name, p_contact_name, p_contact_email, p_contact_phone,
    p_website_url, p_company_size, p_offer_type, p_offer_name,
    p_selected_options, p_project_description, p_desired_deadline,
    p_estimated_budget, p_setup_price, p_monthly_price, p_total_estimate,
    p_referrer, p_user_agent, 'new', 'normal'
  )
  RETURNING id INTO v_id;
  
  RETURN v_id;
END;
$$;

-- Permettre aux rôles anon et authenticated d'appeler cette fonction
GRANT EXECUTE ON FUNCTION public.create_quote_request TO anon;
GRANT EXECUTE ON FUNCTION public.create_quote_request TO authenticated;