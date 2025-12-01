import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GoogleCredentials {
  client_email: string;
  private_key: string;
}

async function getAccessToken(credentials: GoogleCredentials): Promise<string> {
  const jwtHeader = btoa(JSON.stringify({
    alg: "RS256",
    typ: "JWT"
  }));

  const now = Math.floor(Date.now() / 1000);
  const jwtClaimSet = btoa(JSON.stringify({
    iss: credentials.client_email,
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now
  }));

  const signatureInput = `${jwtHeader}.${jwtClaimSet}`;
  
  // Import the private key
  const pemHeader = "-----BEGIN PRIVATE KEY-----";
  const pemFooter = "-----END PRIVATE KEY-----";
  const pemContents = credentials.private_key
    .replace(pemHeader, "")
    .replace(pemFooter, "")
    .replace(/\s/g, "");

  const binaryKey = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0));
  
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryKey,
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256",
    },
    false,
    ["sign"]
  );

  const encoder = new TextEncoder();
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    encoder.encode(signatureInput)
  );

  const signatureBase64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const jwt = `${signatureInput}.${signatureBase64}`;

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!tokenResponse.ok) {
    const error = await tokenResponse.text();
    throw new Error(`Failed to get access token: ${error}`);
  }

  const tokenData = await tokenResponse.json();
  return tokenData.access_token;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, pageUrl, siteUrl } = await req.json();

    // Parse Google credentials from environment
    const credentialsJson = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_KEY');
    if (!credentialsJson) {
      throw new Error('Google Service Account credentials not found');
    }

    console.log('Raw credentials length:', credentialsJson.length);
    console.log('First 100 chars:', credentialsJson.substring(0, 100));
    
    // Validate minimum length
    if (credentialsJson.length < 200) {
      throw new Error(`Invalid credentials: too short (${credentialsJson.length} chars). The GOOGLE_SERVICE_ACCOUNT_KEY secret must contain the complete JSON service account key.`);
    }
    
    let credentials: GoogleCredentials;
    try {
      // Try to parse as-is first
      credentials = JSON.parse(credentialsJson);
    } catch (parseError) {
      const errorMessage = parseError instanceof Error ? parseError.message : String(parseError);
      console.error('Initial parse failed, error:', errorMessage);
      throw new Error(`Failed to parse Google Service Account credentials: ${errorMessage}. Make sure the secret contains valid JSON on a single line.`);
    }
    
    // Validate required fields
    if (!credentials.client_email || !credentials.private_key) {
      throw new Error('Invalid credentials: missing client_email or private_key');
    }
    
    console.log('Credentials parsed successfully, client_email:', credentials.client_email);
    const accessToken = await getAccessToken(credentials);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (action === 'listSites') {
      // List all sites the service account has access to
      console.log('Fetching list of available sites...');
      
      const sitesResponse = await fetch(
        'https://www.googleapis.com/webmasters/v3/sites',
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!sitesResponse.ok) {
        const error = await sitesResponse.text();
        console.error('Failed to list sites:', error);
        throw new Error(`Failed to list sites: ${error}`);
      }

      const sitesData = await sitesResponse.json();
      console.log('Available sites:', JSON.stringify(sitesData, null, 2));

      return new Response(JSON.stringify(sitesData), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'getPerformance') {
      // Get performance data for a specific page
      const targetSiteUrl = siteUrl || 'https://agencehds.fr/';
      
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30); // Last 30 days

      const performanceResponse = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(targetSiteUrl)}/searchAnalytics/query`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            dimensions: ['page'],
            dimensionFilterGroups: pageUrl ? [{
              filters: [{
                dimension: 'page',
                expression: pageUrl,
                operator: 'equals'
              }]
            }] : undefined,
            rowLimit: 1000
          }),
        }
      );

      if (!performanceResponse.ok) {
        const error = await performanceResponse.text();
        console.error('Google Search Console API error:', error);
        throw new Error(`Failed to fetch performance data: ${error}`);
      }

      const performanceData = await performanceResponse.json();

      // Update database with performance data
      if (performanceData.rows && performanceData.rows.length > 0) {
        for (const row of performanceData.rows) {
          const { data: existingPage } = await supabase
            .from('indexation_tracking')
            .select('id')
            .eq('page_url', row.keys[0])
            .maybeSingle();

          if (existingPage) {
            await supabase
              .from('indexation_tracking')
              .update({
                google_clicks: row.clicks || 0,
                google_impressions: row.impressions || 0,
                google_position: row.position || null,
                last_checked_at: new Date().toISOString(),
                status: 'indexed'
              })
              .eq('id', existingPage.id);
          }
        }
      }

      return new Response(
        JSON.stringify({ success: true, data: performanceData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'checkIndexStatus') {
      // Check if URL is indexed
      const inspectResponse = await fetch(
        `https://searchconsole.googleapis.com/v1/urlInspection/index:inspect`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inspectionUrl: pageUrl,
            siteUrl: siteUrl || 'sc-domain:hds.agency'
          }),
        }
      );

      if (!inspectResponse.ok) {
        const error = await inspectResponse.text();
        console.error('URL Inspection API error:', error);
        return new Response(
          JSON.stringify({ success: false, error: 'Failed to check index status' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const inspectData = await inspectResponse.json();
      
      return new Response(
        JSON.stringify({ success: true, data: inspectData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'requestIndexing') {
      // Request indexing for a URL
      const indexingResponse = await fetch(
        `https://indexing.googleapis.com/v3/urlNotifications:publish`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: pageUrl,
            type: 'URL_UPDATED'
          }),
        }
      );

      if (!indexingResponse.ok) {
        const error = await indexingResponse.text();
        console.error('Indexing API error:', error);
        throw new Error(`Failed to request indexing: ${error}`);
      }

      const indexingData = await indexingResponse.json();

      return new Response(
        JSON.stringify({ success: true, data: indexingData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in google-search-console function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
