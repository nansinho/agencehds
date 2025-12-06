import { supabase } from '@/integrations/supabase/client';

export class FirecrawlService {
  // API key is now stored server-side in Supabase secrets
  // No longer stored in localStorage for security

  static async scrapeWebsite(url: string): Promise<{ success: boolean; error?: string; data?: any }> {
    try {
      console.log('Making scrape request via edge function');
      
      const { data, error } = await supabase.functions.invoke('scrape-website', {
        body: { url },
      });

      if (error) throw error;

      if (!data?.success) {
        return { 
          success: false, 
          error: data?.error || 'Failed to scrape website' 
        };
      }

      console.log('Scrape successful:', data);
      return { 
        success: true,
        data: data.data 
      };
    } catch (error) {
      console.error('Error during scrape:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to connect to scraping service' 
      };
    }
  }
}
