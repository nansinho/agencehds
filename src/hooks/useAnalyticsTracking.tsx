import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

// Generate or retrieve session ID
const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

export const useAnalyticsTracking = () => {
  const location = useLocation();
  const lastTrackedPath = useRef<string | null>(null);
  const pageLoadTime = useRef<number>(Date.now());

  useEffect(() => {
    const trackPageView = async () => {
      // Avoid duplicate tracking for same path
      if (lastTrackedPath.current === location.pathname) {
        return;
      }
      
      // Don't track admin pages
      if (location.pathname.startsWith('/admin')) {
        return;
      }

      const sessionId = getSessionId();
      const referrer = document.referrer || null;
      
      try {
        // Track page view event
        await supabase.from('analytics_events').insert({
          event_type: 'page_view',
          event_name: 'page_view',
          page_url: location.pathname,
          session_id: sessionId,
          referrer: referrer,
          metadata: {
            title: document.title,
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
              page_views: (existingSession.page_views || 0) + 1,
              last_seen_at: new Date().toISOString(),
            })
            .eq('session_id', sessionId);
        } else {
          await supabase.from('analytics_sessions').insert({
            session_id: sessionId,
            landing_page: location.pathname,
            referrer: referrer,
            user_agent: navigator.userAgent,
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
      if (lastTrackedPath.current && !lastTrackedPath.current.startsWith('/admin')) {
        const timeSpent = Math.round((Date.now() - pageLoadTime.current) / 1000);
        const sessionId = getSessionId();
        
        try {
          await supabase.from('analytics_page_views').insert({
            page_url: lastTrackedPath.current,
            page_title: document.title,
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
  const sessionId = getSessionId();
  
  try {
    await supabase.from('analytics_events').insert({
      event_type: eventType,
      event_name: eventName,
      page_url: window.location.pathname,
      session_id: sessionId,
      metadata: metadata as Json,
    });
  } catch (error) {
    console.debug('Analytics event tracking error:', error);
  }
};
