-- Create quote_requests table for storing quote requests instead of orders
CREATE TABLE public.quote_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Company Information
  company_name VARCHAR(200) NOT NULL,
  contact_name VARCHAR(100) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(20),
  website_url TEXT,
  company_size VARCHAR(50),
  
  -- Project Information
  offer_type VARCHAR(100) NOT NULL,
  offer_name TEXT NOT NULL,
  selected_options JSONB DEFAULT '[]'::jsonb,
  project_description TEXT,
  desired_deadline VARCHAR(100),
  estimated_budget VARCHAR(100),
  
  -- Pricing Information
  setup_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  monthly_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_estimate DECIMAL(10,2) NOT NULL DEFAULT 0,
  
  -- Status
  status VARCHAR(50) NOT NULL DEFAULT 'new',
  priority VARCHAR(20) NOT NULL DEFAULT 'normal',
  admin_notes TEXT,
  
  -- Metadata
  referrer TEXT,
  user_agent TEXT
);

-- Enable RLS
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;

-- Admin can view all quote requests
CREATE POLICY "Admin can view all quote requests"
ON public.quote_requests
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'admin'
  )
);

-- Admin can update quote requests
CREATE POLICY "Admin can update quote requests"
ON public.quote_requests
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'admin'
  )
);

-- Admin can delete quote requests
CREATE POLICY "Admin can delete quote requests"
ON public.quote_requests
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'admin'
  )
);

-- Anyone can insert quote requests (public form)
CREATE POLICY "Anyone can insert quote requests"
ON public.quote_requests
FOR INSERT
WITH CHECK (true);

-- Create trigger to update updated_at
CREATE TRIGGER update_quote_requests_updated_at
BEFORE UPDATE ON public.quote_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster queries
CREATE INDEX idx_quote_requests_status ON public.quote_requests(status);
CREATE INDEX idx_quote_requests_created_at ON public.quote_requests(created_at DESC);
CREATE INDEX idx_quote_requests_email ON public.quote_requests(contact_email);