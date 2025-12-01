import { supabase } from '@/integrations/supabase/client';

export class FirecrawlService {
  private static API_KEY_STORAGE_KEY = 'firecrawl_api_key';

  static saveApiKey(apiKey: string): void {
    localStorage.setItem(this.API_KEY_STORAGE_KEY, apiKey);
    console.log('API key saved successfully');
  }

  static getApiKey(): string | null {
    return localStorage.getItem(this.API_KEY_STORAGE_KEY);
  }

  static async testApiKey(apiKey: string): Promise<boolean> {
    try {
      console.log('Testing API key with edge function');
      const { data, error } = await supabase.functions.invoke('scrape-website', {
        body: { url: 'https://example.com', apiKey },
      });

      if (error) throw error;
      return data?.success || false;
    } catch (error) {
      console.error('Error testing API key:', error);
      return false;
    }
  }

  static async scrapeWebsite(url: string): Promise<{ success: boolean; error?: string; data?: any }> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      return { success: false, error: 'API key not found' };
    }

    try {
      console.log('Making scrape request via edge function');
      
      const { data, error } = await supabase.functions.invoke('scrape-website', {
        body: { url, apiKey },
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
