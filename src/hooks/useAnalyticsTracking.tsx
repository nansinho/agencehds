import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

// Rate limiting configuration
const RATE_LIMIT_MAX_REQUESTS = 30; // Max requests per window
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute window

// In-memory rate limiting tracker
const rateLimitTracker = {
  requests: 0,
  windowStart: Date.now(),
  
  canMakeRequest(): boolean {
    const now = Date.now();
    // Reset window if expired
    if (now - this.windowStart > RATE_LIMIT_WINDOW_MS) {
      this.requests = 0;
      this.windowStart = now;
    }
    
    if (this.requests >= RATE_LIMIT_MAX_REQUESTS) {
      console.debug('Analytics rate limit reached');
      return false;
    }
    
    this.requests++;
    return true;
  }
};

// Session ID validation - must match our generated format
const isValidSessionId = (sessionId: string): boolean => {
  // Format: session_{timestamp}_{random}
  const sessionIdPattern = /^session_\d{13}_[a-z0-9]{10,15}$/;
  return sessionIdPattern.test(sessionId);
};

// Generate or retrieve session ID
const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId || !isValidSessionId(sessionId)) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

// Validate page URL to prevent injection
const sanitizePageUrl = (url: string): string => {
  // Only allow alphanumeric, hyphens, underscores, slashes
  const sanitized = url.replace(/[^a-zA-Z0-9\-_\/]/g, '');
  // Limit length
  return sanitized.substring(0, 200);
};

export const useAnalyticsTracking = () => {
  const location = useLocation();
  const lastTrackedPath = useRef<string | null>(null);
  const pageLoadTime = useRef<number>(Date.now());

  useEffect(() => {
    const trackPageView = async () => {
      // Rate limit check
      if (!rateLimitTracker.canMakeRequest()) {
        return;
      }

      // Avoid duplicate tracking for same path
      if (lastTrackedPath.current === location.pathname) {
        return;
      }
      
      // Don't track admin pages
      if (location.pathname.startsWith('/admin')) {
        return;
      }

      const sessionId = getSessionId();
      
      // Validate session ID format
      if (!isValidSessionId(sessionId)) {
        console.debug('Invalid session ID format');
        return;
      }

      const referrer = document.referrer ? sanitizePageUrl(document.referrer) : null;
      const sanitizedPath = sanitizePageUrl(location.pathname);
      
      try {
        // Track page view event
        await supabase.from('analytics_events').insert({
          event_type: 'page_view',
          event_name: 'page_view',
          page_url: sanitizedPath,
          session_id: sessionId,
          referrer: referrer,
          metadata: {
            title: document.title.substring(0, 200), // Limit title length
            timestamp: new Date().toISOString(),
          } as Json
        });

        // Update or create session
        const { data: existingSession } = await supabase
          .from('analytics_sessions')
          .select('*')
          .eq('session_id', sessionId)
          .single();

        if (existingSession) {
          await supabase
            .from('analytics_sessions')
            .update({
              page_views: Math.min((existingSession.page_views || 0) + 1, 10000), // Cap page views
              last_seen_at: new Date().toISOString(),
            })
            .eq('session_id', sessionId);
        } else {
          await supabase.from('analytics_sessions').insert({
            session_id: sessionId,
            landing_page: sanitizedPath,
            referrer: referrer,
            user_agent: navigator.userAgent.substring(0, 500), // Limit user agent length
            page_views: 1,
          });
        }

        lastTrackedPath.current = location.pathname;
        pageLoadTime.current = Date.now();
      } catch (error) {
        // Silently fail - don't break the app for analytics
        console.debug('Analytics tracking error:', error);
      }
    };

    trackPageView();
  }, [location.pathname]);

  // Track page exit / time spent
  useEffect(() => {
    const trackTimeSpent = async () => {
      // Rate limit check
      if (!rateLimitTracker.canMakeRequest()) {
        return;
      }

      if (lastTrackedPath.current && !lastTrackedPath.current.startsWith('/admin')) {
        const timeSpent = Math.min(Math.round((Date.now() - pageLoadTime.current) / 1000), 3600); // Cap at 1 hour
        const sessionId = getSessionId();
        
        // Validate session ID format
        if (!isValidSessionId(sessionId)) {
          return;
        }
        
        try {
          await supabase.from('analytics_page_views').insert({
            page_url: sanitizePageUrl(lastTrackedPath.current),
            page_title: document.title.substring(0, 200),
            session_id: sessionId,
            duration_seconds: timeSpent,
          });
        } catch (error) {
          console.debug('Analytics time tracking error:', error);
        }
      }
    };

    // Track on page unload
    const handleBeforeUnload = () => {
      trackTimeSpent();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      trackTimeSpent();
    };
  }, [location.pathname]);
};

// Track custom events
export const trackEvent = async (
  eventName: string, 
  eventType: string = 'custom', 
  metadata: Record<string, string | number | boolean> = {}
) => {
  // Rate limit check
  if (!rateLimitTracker.canMakeRequest()) {
    return;
  }

  const sessionId = getSessionId();
  
  // Validate session ID format
  if (!isValidSessionId(sessionId)) {
    console.debug('Invalid session ID format');
    return;
  }

  // Sanitize inputs
  const sanitizedEventName = eventName.replace(/[^a-zA-Z0-9_\-]/g, '').substring(0, 100);
  const sanitizedEventType = eventType.replace(/[^a-zA-Z0-9_\-]/g, '').substring(0, 50);
  
  try {
    await supabase.from('analytics_events').insert({
      event_type: sanitizedEventType,
      event_name: sanitizedEventName,
      page_url: sanitizePageUrl(window.location.pathname),
      session_id: sessionId,
      metadata: metadata as Json,
    });
  } catch (error) {
    console.debug('Analytics event tracking error:', error);
  }
};
