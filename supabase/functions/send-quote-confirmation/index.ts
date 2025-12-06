import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting (5 requests per hour per IP)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in milliseconds

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  // Clean up old entries
  if (record && now > record.resetTime) {
    rateLimitMap.delete(ip);
  }

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 };
  }

  record.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX - record.count };
}

// Zod validation schema for quote confirmation requests
const quoteConfirmSchema = z.object({
  quoteId: z.string().uuid("Invalid quote ID format"),
  contactEmail: z.string().email("Invalid email format").max(255),
  contactName: z.string().min(1, "Contact name required").max(100).trim(),
  companyName: z.string().min(1, "Company name required").max(200).trim(),
  offerName: z.string().max(200),
  setupPrice: z.number().nonnegative("Setup price must be non-negative"),
  monthlyPrice: z.number().nonnegative("Monthly price must be non-negative"),
  totalEstimate: z.number().nonnegative("Total estimate must be non-negative"),
  selectedOptions: z.unknown(),
  adminEmail: z.string().email("Invalid admin email").optional(),
});

type QuoteConfirmationRequest = z.infer<typeof quoteConfirmSchema>;

// Helper function to send email via SMTP using raw TCP connection
async function sendEmailViaSMTP(
  to: string,
  subject: string,
  htmlContent: string,
  from: string,
  fromName: string,
  replyTo?: string
) {
  const smtpUser = Deno.env.get("SMTP_USER");
  const smtpPass = Deno.env.get("SMTP_PASS");

  if (!smtpUser || !smtpPass) {
    throw new Error("SMTP credentials not configured");
  }

  // Connect to SMTP server
  const conn = await Deno.connectTls({
    hostname: "smtp.hostinger.com",
    port: 465,
  });

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  // Helper to send and receive SMTP commands
  async function sendCommand(command: string): Promise<string> {
    await conn.write(encoder.encode(command + "\r\n"));
    const buffer = new Uint8Array(1024);
    const n = await conn.read(buffer);
    const response = decoder.decode(buffer.subarray(0, n || 0));
    console.log(`SMTP Command: ${command.substring(0, 50)}...`);
    console.log(`SMTP Response: ${response}`);
    return response;
  }

  try {
    // Read server greeting
    const buffer = new Uint8Array(1024);
    const greetingBytes = await conn.read(buffer);
    const greeting = decoder.decode(buffer.subarray(0, greetingBytes || 0));
    console.log(`SMTP Greeting: ${greeting}`);

    // EHLO
    await sendCommand(`EHLO smtp.hostinger.com`);

    // AUTH LOGIN
    await sendCommand("AUTH LOGIN");
    await sendCommand(btoa(smtpUser));
    await sendCommand(btoa(smtpPass));

    // MAIL FROM
    await sendCommand(`MAIL FROM:<${from}>`);

    // RCPT TO
    await sendCommand(`RCPT TO:<${to}>`);

    // DATA
    await sendCommand("DATA");

    // Email content
    const emailContent = [
      `From: ${fromName} <${from}>`,
      `To: ${to}`,
      `Subject: ${subject}`,
      `Content-Type: text/html; charset=utf-8`,
      `MIME-Version: 1.0`,
      replyTo ? `Reply-To: ${replyTo}` : "",
      "",
      htmlContent,
      ".",
    ]
      .filter(Boolean)
      .join("\r\n");

    await conn.write(encoder.encode(emailContent + "\r\n"));
    const buffer2 = new Uint8Array(1024);
    const dataResponse = await conn.read(buffer2);
    const dataResult = decoder.decode(buffer2.subarray(0, dataResponse || 0));
    console.log(`SMTP Data Response: ${dataResult}`);
    
    // Check if email was accepted
    if (!dataResult.startsWith('250')) {
      throw new Error(`SMTP Error: ${dataResult}`);
    }

    // QUIT
    await sendCommand("QUIT");
  } catch (smtpError: any) {
    console.error(`SMTP Connection Error: ${smtpError.message}`);
    throw new Error(`Failed to send email via SMTP: ${smtpError.message}`);
  } finally {
    conn.close();
  }
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(price);
}

function generateClientEmailHTML(data: QuoteConfirmationRequest): string {
  const options = data.selectedOptions as { additionalOptions?: { name: string; price: number }[]; maintenance?: { name: string; price: number; duration?: string } } | null;
  
  const optionsHTML = options?.additionalOptions?.length
    ? `
      <div style="margin: 20px 0;">
        <h3 style="color: #1e3a8a; margin-bottom: 10px;">Options sélectionnées:</h3>
        <ul style="list-style: none; padding: 0;">
          ${options.additionalOptions.map((opt) => `
            <li style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
              ${opt.name} - ${formatPrice(opt.price)}
            </li>
          `).join('')}
        </ul>
      </div>
    `
    : '';

  const maintenanceHTML = options?.maintenance
    ? `
      <div style="margin: 20px 0;">
        <h3 style="color: #1e3a8a; margin-bottom: 10px;">Maintenance:</h3>
        <p style="padding: 8px 0;">
          ${options.maintenance.name} - ${formatPrice(options.maintenance.price)}/mois
        </p>
      </div>
    `
    : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #1e3a8a 0%, #0d9488 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Confirmation de demande de devis</h1>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px;">Bonjour ${data.contactName},</p>
        
        <p>Nous avons bien reçu votre demande de devis. Voici le récapitulatif de votre demande :</p>
        
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Numéro de demande:</strong> <span style="color: #0d9488; font-size: 18px; font-weight: bold;">${data.quoteId}</span></p>
          <p style="margin: 5px 0;"><strong>Entreprise:</strong> ${data.companyName}</p>
          <p style="margin: 5px 0;"><strong>Offre sélectionnée:</strong> ${data.offerName}</p>
        </div>

        ${optionsHTML}
        ${maintenanceHTML}

        <div style="background: #1e3a8a; color: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0;">Récapitulatif tarifaire</h3>
          <div style="display: flex; justify-content: space-between; margin: 10px 0;">
            <span>Prix de mise en place:</span>
            <span style="font-weight: bold;">${formatPrice(data.setupPrice)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin: 10px 0;">
            <span>Abonnement mensuel:</span>
            <span style="font-weight: bold;">${formatPrice(data.monthlyPrice)}</span>
          </div>
          <div style="border-top: 2px solid rgba(255,255,255,0.3); margin-top: 15px; padding-top: 15px;">
            <div style="display: flex; justify-content: space-between;">
              <span style="font-size: 18px;">Total premier paiement:</span>
              <span style="font-size: 24px; font-weight: bold;">${formatPrice(data.totalEstimate)}</span>
            </div>
          </div>
        </div>

        <div style="background: #ecfdf5; border-left: 4px solid #0d9488; padding: 15px; margin: 20px 0;">
          <h3 style="color: #065f46; margin-top: 0;">Prochaines étapes</h3>
          <ol style="margin: 10px 0; padding-left: 20px;">
            <li style="margin: 8px 0;">Notre équipe examine votre demande</li>
            <li style="margin: 8px 0;">Vous recevrez un devis détaillé sous 24-48h</li>
            <li style="margin: 8px 0;">Échange sur les détails de votre projet</li>
            <li style="margin: 8px 0;">Validation et démarrage du projet</li>
          </ol>
        </div>

        <p style="margin-top: 30px;">Si vous avez des questions, n'hésitez pas à nous contacter en répondant à cet email.</p>
        
        <p style="margin-top: 20px;">Cordialement,<br><strong>L'équipe HDS Agency</strong></p>
      </div>
      
      <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 14px;">
        <p>HDS Agency - Agence digitale spécialisée dans le développement web</p>
      </div>
    </body>
    </html>
  `;
}

function generateAdminEmailHTML(data: QuoteConfirmationRequest): string {
  const options = data.selectedOptions as { additionalOptions?: { name: string; price: number }[]; maintenance?: { name: string; price: number; duration?: string } } | null;
  
  const optionsHTML = options?.additionalOptions?.length
    ? `
      <div style="margin: 15px 0;">
        <h4 style="color: #1e3a8a; margin-bottom: 8px;">Options supplémentaires:</h4>
        <ul style="list-style: none; padding: 0;">
          ${options.additionalOptions.map((opt) => `
            <li style="padding: 5px 0; border-bottom: 1px solid #e5e7eb;">
              ${opt.name} - ${formatPrice(opt.price)}
            </li>
          `).join('')}
        </ul>
      </div>
    `
    : '<p><em>Aucune option supplémentaire</em></p>';

  const maintenanceHTML = options?.maintenance
    ? `
      <div style="margin: 15px 0;">
        <h4 style="color: #1e3a8a; margin-bottom: 8px;">Maintenance:</h4>
        <p>${options.maintenance.name} - ${formatPrice(options.maintenance.price)}/mois${options.maintenance.duration ? ` (${options.maintenance.duration})` : ''}</p>
      </div>
    `
    : '<p><em>Pas de maintenance sélectionnée</em></p>';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #dc2626 0%, #7c2d12 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">🔔 Nouvelle demande de devis</h1>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
        <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin-bottom: 20px;">
          <p style="margin: 0; color: #991b1b; font-weight: bold;">Action requise: Nouvelle demande de devis à traiter</p>
        </div>

        <h2 style="color: #1e3a8a; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">Informations client</h2>
        <table style="width: 100%; margin: 15px 0;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; width: 150px;">ID Demande:</td>
            <td style="padding: 8px 0; color: #0d9488; font-weight: bold;">${data.quoteId}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold;">Entreprise:</td>
            <td style="padding: 8px 0;">${data.companyName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold;">Contact:</td>
            <td style="padding: 8px 0;">${data.contactName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold;">Email:</td>
            <td style="padding: 8px 0;"><a href="mailto:${data.contactEmail}" style="color: #0d9488;">${data.contactEmail}</a></td>
          </tr>
        </table>

        <h2 style="color: #1e3a8a; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-top: 30px;">Détails de l'offre</h2>
        <p style="font-size: 18px; color: #1e3a8a; font-weight: bold;">${data.offerName}</p>
        
        ${optionsHTML}
        ${maintenanceHTML}

        <div style="background: #1e3a8a; color: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0;">Tarification</h3>
          <div style="display: flex; justify-content: space-between; margin: 10px 0;">
            <span>Setup:</span>
            <span style="font-weight: bold;">${formatPrice(data.setupPrice)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin: 10px 0;">
            <span>Mensuel:</span>
            <span style="font-weight: bold;">${formatPrice(data.monthlyPrice)}</span>
          </div>
          <div style="border-top: 2px solid rgba(255,255,255,0.3); margin-top: 15px; padding-top: 15px;">
            <div style="display: flex; justify-content: space-between;">
              <span style="font-size: 18px;">Premier paiement:</span>
              <span style="font-size: 24px; font-weight: bold;">${formatPrice(data.totalEstimate)}</span>
            </div>
          </div>
        </div>

        <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
          <p style="margin: 0; color: #92400e;"><strong>⏰ À faire:</strong> Contacter le client sous 24h pour discuter du projet</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  console.log(`[send-quote-confirmation] Request received: ${req.method}`);
  
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("[send-quote-confirmation] Starting to process request...");
    // Rate limiting based on IP
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    
    const rateLimitCheck = checkRateLimit(clientIP);
    
    if (!rateLimitCheck.allowed) {
      console.warn(`Rate limit exceeded for IP: ${clientIP}`);
      return new Response(
        JSON.stringify({ 
          error: "Trop de demandes. Veuillez réessayer plus tard.",
          remaining: 0
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(rateLimitMap.get(clientIP)?.resetTime || Date.now()),
            ...corsHeaders,
          },
        }
      );
    }

    console.log(`Rate limit check passed for IP ${clientIP}: ${rateLimitCheck.remaining} requests remaining`);

    // Parse and validate input with Zod
    const rawInput = await req.json();
    const validationResult = quoteConfirmSchema.safeParse(rawInput);
    
    if (!validationResult.success) {
      console.error('Validation failed:', validationResult.error.errors);
      return new Response(
        JSON.stringify({ 
          error: "Données invalides",
          details: validationResult.error.errors.map(e => e.message)
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        }
      );
    }

    const requestData = validationResult.data;

    // Validate quoteId exists in database
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { data: quoteExists, error: quoteError } = await supabaseClient
      .from('quote_requests')
      .select('id')
      .eq('id', requestData.quoteId)
      .single();

    if (quoteError || !quoteExists) {
      console.error(`Invalid quoteId: ${requestData.quoteId}`, quoteError);
      return new Response(
        JSON.stringify({ 
          error: "ID de devis invalide",
          quoteId: requestData.quoteId
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        }
      );
    }

    console.log(`Processing quote confirmation for: ${requestData.contactEmail} (quoteId: ${requestData.quoteId})`);

    // Get SMTP user email
    const smtpUser = Deno.env.get("SMTP_USER");
    
    if (!smtpUser) {
      throw new Error("SMTP_USER is not configured");
    }

    console.log(`Using SMTP authenticated email: ${smtpUser}`);

    // Get email settings (reuse supabaseClient from validation)
    const { data: emailSettings, error: settingsError } = await supabaseClient
      .from('email_settings')
      .select('*')
      .single();

    if (settingsError) {
      console.error("Error fetching email settings:", settingsError);
      throw new Error("Could not fetch email settings");
    }

    const fromName = emailSettings.from_name || "HDS Agency";

    // Generate email HTML
    const clientHTML = generateClientEmailHTML(requestData);
    const adminHTML = generateAdminEmailHTML(requestData);

    // Send confirmation email to client
    console.log(`Sending confirmation to client: ${requestData.contactEmail}`);
    await sendEmailViaSMTP(
      requestData.contactEmail,
      `Confirmation de votre demande de devis #${requestData.quoteId}`,
      clientHTML,
      smtpUser,
      fromName
    );
    console.log("Client confirmation sent successfully");

    // Send notification to both admin emails
    const adminEmails = ['contact@harua-ds.com', 'contact@agencehds.fr'];
    
    for (const adminEmail of adminEmails) {
      console.log(`Sending notification to admin: ${adminEmail}`);
      await sendEmailViaSMTP(
        adminEmail,
        `🔔 Nouvelle demande de devis #${requestData.quoteId} - ${requestData.companyName}`,
        adminHTML,
        smtpUser,
        fromName,
        requestData.contactEmail // Reply-To
      );
      console.log(`Admin notification sent successfully to ${adminEmail}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Quote confirmation emails sent successfully",
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "X-RateLimit-Remaining": String(rateLimitCheck.remaining),
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-quote-confirmation function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
