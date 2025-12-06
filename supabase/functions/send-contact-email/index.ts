import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import React from 'https://esm.sh/react@18.3.1';
import { renderAsync } from 'https://esm.sh/@react-email/components@0.0.22';
import { ContactConfirmationEmail } from './_templates/contact-confirmation.tsx';
import { AdminNotificationEmail } from './_templates/admin-notification.tsx';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Zod schema for input validation
const contactEmailSchema = z.object({
  name: z.string().min(1, "Nom requis").max(100, "Nom trop long").trim(),
  email: z.string().email("Email invalide").max(255, "Email trop long"),
  phone: z.string().max(20, "Téléphone trop long").optional(),
  subject: z.string().min(1, "Sujet requis").max(200, "Sujet trop long").trim(),
  message: z.string().min(10, "Message trop court").max(5000, "Message trop long").trim(),
  adminEmail: z.string().email("Email admin invalide"),
});

type ContactEmailRequest = z.infer<typeof contactEmailSchema>;

// Security logging function
async function logSecurityEvent(
  supabase: any,
  eventType: string,
  details: Record<string, unknown>,
  ip: string | null
) {
  try {
    await supabase.from("security_logs").insert({
      event_type: eventType,
      details: JSON.stringify(details),
      ip_address: ip,
      severity: eventType.includes("failed") || eventType.includes("suspicious") ? "warning" : "info",
    });
  } catch (e) {
    console.error("Failed to log security event:", e);
  }
}

// Helper function to send email via SMTP using raw TCP connection with anti-spam headers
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

    // Generate Message-ID and Date for better deliverability
    const messageId = `<${Date.now()}.${Math.random().toString(36).substring(2)}@agencehds.fr>`;
    const currentDate = new Date().toUTCString();

    // Email content with enhanced anti-spam headers
    const emailContent = [
      `From: ${fromName} <${from}>`,
      `To: ${to}`,
      `Subject: ${subject}`,
      `Date: ${currentDate}`,
      `Message-ID: ${messageId}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset=utf-8`,
      `Content-Transfer-Encoding: quoted-printable`,
      `X-Mailer: Agence HDS Contact System`,
      `X-Priority: 3`,
      `Importance: Normal`,
      replyTo ? `Reply-To: ${replyTo}` : "",
      // Anti-spam headers
      `List-Unsubscribe: <mailto:contact@agencehds.fr?subject=unsubscribe>`,
      `Precedence: bulk`,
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

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || 
                   req.headers.get("x-real-ip") || "unknown";

  // Initialize Supabase client early for logging
  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  try {
    // Parse and validate input with Zod
    let rawData: unknown;
    try {
      rawData = await req.json();
    } catch {
      console.error("Invalid JSON received");
      await logSecurityEvent(supabaseClient, "invalid_json_request", { endpoint: "send-contact-email" }, clientIP);
      return new Response(
        JSON.stringify({ error: "Requête invalide" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const validationResult = contactEmailSchema.safeParse(rawData);
    
    if (!validationResult.success) {
      const errorDetails = validationResult.error.errors.map(e => e.message).join(", ");
      console.error("Validation error:", errorDetails);
      await logSecurityEvent(supabaseClient, "validation_failed", { 
        endpoint: "send-contact-email",
        errors: validationResult.error.errors 
      }, clientIP);
      return new Response(
        JSON.stringify({ error: "Données invalides" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { name, email, phone, subject, message, adminEmail } = validationResult.data;

    // Get SMTP user email (must be used as FROM with Hostinger)
    const smtpUser = Deno.env.get("SMTP_USER");
    
    if (!smtpUser) {
      throw new Error("SMTP_USER is not configured");
    }

    console.log(`Using SMTP authenticated email: ${smtpUser}`);
    console.log("Fetching email settings from database...");
    
    const { data: emailSettings, error: settingsError } = await supabaseClient
      .from('email_settings')
      .select('*')
      .single();

    if (settingsError) {
      console.error("Error fetching email settings:", settingsError);
      throw new Error("Could not fetch email settings");
    }

    console.log("Email settings loaded:", {
      from_name: emailSettings.from_name,
      smtp_user: smtpUser
    });

    // Fetch site settings for template variables
    const { data: siteSettings, error: siteError } = await supabaseClient
      .from('site_settings')
      .select('*')
      .eq('setting_key', 'site_info')
      .single();

    const siteName = siteSettings?.setting_value?.siteName || 'Agence Web HDS';
    const siteUrl = siteSettings?.setting_value?.siteUrl || 'https://agencehds.fr';
    const contactEmail = siteSettings?.setting_value?.contactEmail || 'contact@agencehds.fr';
    const phoneNumber = siteSettings?.setting_value?.phone || '06 24 63 30 54';
    const siteAddress = siteSettings?.setting_value?.address || 'Aix-en-Provence, France';

    console.log("Rendering confirmation email with React Email...");
    
    // Render confirmation email using React Email
    const clientHtml = await renderAsync(
      React.createElement(ContactConfirmationEmail, {
        name,
        subject,
        message,
        siteName,
        siteUrl,
        contactEmail,
        phone: phoneNumber,
        address: siteAddress,
      })
    );

    const clientSubject = `Nous avons bien reçu votre message - ${siteName}`;

    console.log(`Sending confirmation email to ${email} from ${emailSettings.from_name} <${smtpUser}>...`);

    await sendEmailViaSMTP(
      email,
      clientSubject,
      clientHtml,
      smtpUser, // CRITICAL: Use SMTP_USER as sender (required by Hostinger)
      emailSettings.from_name
    );

    console.log("Confirmation email sent successfully");

    // Render admin notification email using React Email
    const timestamp = new Date().toLocaleString('fr-FR', {
      dateStyle: 'full',
      timeStyle: 'short'
    });

    console.log("Rendering admin notification email with React Email...");

    const adminHtml = await renderAsync(
      React.createElement(AdminNotificationEmail, {
        name,
        email,
        phone,
        subject,
        message,
        timestamp,
        siteName,
        siteUrl,
      })
    );

    const adminSubject = `🔔 Nouveau message de contact - ${name}`;

    console.log(`Sending notification to ${adminEmail} from ${emailSettings.from_name} <${smtpUser}>...`);

    await sendEmailViaSMTP(
      adminEmail,
      adminSubject,
      adminHtml,
      smtpUser, // CRITICAL: Use SMTP_USER as sender (required by Hostinger)
      emailSettings.from_name,
      email // Reply-To set to contact's email
    );

    console.log("Admin notification sent successfully");

    // Log successful contact
    await logSecurityEvent(supabaseClient, "contact_email_sent", { 
      email,
      subject: subject.substring(0, 50) 
    }, clientIP);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Emails sent successfully",
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-contact-email function:", error);
    await logSecurityEvent(supabaseClient, "contact_email_failed", { 
      error: error.message 
    }, clientIP);
    // Return generic error message to client, keep details in server logs
    return new Response(JSON.stringify({ error: "Une erreur est survenue lors de l'envoi de l'email. Veuillez réessayer." }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
