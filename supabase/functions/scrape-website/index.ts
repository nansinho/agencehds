import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { DOMParser } from "https://deno.land/x/deno_dom@v0.1.38/deno-dom-wasm.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Blocked hostnames (internal, localhost, metadata endpoints)
const BLOCKED_HOSTS = [
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '169.254.169.254', // AWS/GCP metadata
  'metadata.google.internal',
  '10.0.0.1',
  '192.168.1.1',
];

// Check if hostname is a private/internal IP
function isPrivateIP(hostname: string): boolean {
  // Private IPv4 ranges
  const privatePatterns = [
    /^10\./,                          // 10.0.0.0/8
    /^192\.168\./,                     // 192.168.0.0/16
    /^172\.(1[6-9]|2[0-9]|3[01])\./,  // 172.16.0.0/12
    /^127\./,                          // Loopback
    /^0\./,                            // 0.0.0.0/8
    /^169\.254\./,                     // Link-local
    /^fc00:/i,                         // IPv6 private
    /^fe80:/i,                         // IPv6 link-local
    /^::1$/,                           // IPv6 loopback
  ];
  
  return privatePatterns.some(pattern => pattern.test(hostname));
}

// Validate URL for SSRF protection
function validateUrl(urlString: string): { valid: boolean; error?: string; url?: URL } {
  try {
    const url = new URL(urlString);
    
    // Only allow http and https protocols
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { valid: false, error: 'Only HTTP and HTTPS protocols are allowed' };
    }
    
    // Check against blocked hosts
    if (BLOCKED_HOSTS.includes(url.hostname.toLowerCase())) {
      return { valid: false, error: 'Access to internal addresses is not allowed' };
    }
    
    // Check for private IP ranges
    if (isPrivateIP(url.hostname)) {
      return { valid: false, error: 'Access to private IP addresses is not allowed' };
    }
    
    // Block URLs with credentials
    if (url.username || url.password) {
      return { valid: false, error: 'URLs with credentials are not allowed' };
    }
    
    return { valid: true, url };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url) {
      console.error('URL is required');
      return new Response(
        JSON.stringify({ success: false, error: 'URL is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate URL against SSRF attacks
    const validation = validateUrl(url);
    if (!validation.valid) {
      console.error('URL validation failed:', validation.error);
      return new Response(
        JSON.stringify({ success: false, error: validation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Scraping URL:', url);

    // Fetch the website content
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!response.ok) {
      console.error('Failed to fetch URL:', response.status);
      return new Response(
        JSON.stringify({ success: false, error: `Failed to fetch website: ${response.status}` }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const html = await response.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');

    if (!doc) {
      console.error('Failed to parse HTML');
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to parse HTML' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract metadata
    const title = doc.querySelector('title')?.textContent || 
                  doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || 
                  '';
    
    const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') ||
                       doc.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
                       '';

    // Extract main content - prioritize main, article, or body text
    let textContent = '';
    const mainElement = doc.querySelector('main') || doc.querySelector('article') || doc.querySelector('body');
    
    if (mainElement) {
      // Remove script and style tags
      const scripts = mainElement.querySelectorAll('script, style, nav, header, footer');
      scripts.forEach(script => {
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      });
      
      // Get text content
      textContent = mainElement.textContent || '';
      
      // Clean up whitespace
      textContent = textContent
        .replace(/\s+/g, ' ')
        .replace(/\n+/g, '\n')
        .trim();
    }

    // Create markdown-like content
    const markdown = `# ${title}\n\n${description}\n\n${textContent.slice(0, 5000)}`;

    console.log('Scrape successful, content length:', markdown.length);

    const data = {
      title,
      description,
      markdown,
      html: html.slice(0, 10000), // Limit HTML size
    };

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error scraping website:', error);
    return new Response(
      JSON.stringify({ success: false, error: 'An error occurred while processing your request' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
