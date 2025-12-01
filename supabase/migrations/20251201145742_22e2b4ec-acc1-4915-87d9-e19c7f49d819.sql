CREATE TABLE IF NOT EXISTS public.analytics_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL UNIQUE,
  user_agent TEXT,
  ip_address TEXT,
  referrer TEXT,
  landing_page TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  page_views INTEGER DEFAULT 0
);

ALTER TABLE public.analytics_sessions ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_analytics_sessions_created_at ON public.analytics_sessions(created_at DESC);
CREATE INDEX idx_analytics_sessions_session_id ON public.analytics_sessions(session_id);

CREATE TABLE IF NOT EXISTS public.analytics_page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  page_url TEXT NOT NULL,
  page_title TEXT,
  duration_seconds INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.analytics_page_views ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_analytics_page_views_created_at ON public.analytics_page_views(created_at DESC);
CREATE INDEX idx_analytics_page_views_session_id ON public.analytics_page_views(session_id);

CREATE TABLE IF NOT EXISTS public.service_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_key TEXT NOT NULL UNIQUE,
  stat_number TEXT NOT NULL,
  stat_label TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.service_stats ENABLE ROW LEVEL SECURITY;