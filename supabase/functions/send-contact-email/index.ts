import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ContactEmailRequest {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  adminEmail: string;
}

// Simple template renderer
function renderTemplate(template: string, data: Record<string, any>): string {
  let rendered = template;
  
  // Replace simple variables {{variable}}
  Object.keys(data).forEach(key => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    rendered = rendered.replace(regex, data[key] || '');
  });
  
  // Handle conditional {{#if phone}}...{{/if}}
  rendered = rendered.replace(/{{#if\s+(\w+)}}([\s\S]*?){{\/if}}/g, (match, condition, content) => {
    return data[condition] ? content : '';
  });
  
  return rendered;
}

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

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      name,
      email,
      phone,
      subject,
      message,
      adminEmail,
    }: ContactEmailRequest = await req.json();

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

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

    const siteName = siteSettings?.setting_value?.siteName || 'HDS Agency';
    const footerText = emailSettings.footer_text || 'HDS Agency - Agence digitale spécialisée dans le développement web';

    // Fetch templates
    const { data: templates, error: templatesError } = await supabaseClient
      .from('email_templates')
      .select('*')
      .in('template_key', ['contact_confirmation', 'contact_admin_notification']);

    if (templatesError) {
      console.error("Error fetching templates:", templatesError);
      throw new Error("Could not fetch email templates");
    }

    const confirmationTemplate = templates.find(t => t.template_key === 'contact_confirmation');
    const adminTemplate = templates.find(t => t.template_key === 'contact_admin_notification');

    if (!confirmationTemplate || !adminTemplate) {
      throw new Error("Email templates not found");
    }

    console.log("Templates loaded successfully");

    // Prepare template data
    const templateData = {
      name,
      email,
      phone: phone || '',
      subject,
      message,
      siteName,
      footerText
    };

    // Render confirmation email
    const clientSubject = renderTemplate(confirmationTemplate.subject, templateData);
    const clientHtml = renderTemplate(confirmationTemplate.html_content, templateData);

    console.log(`Sending confirmation email to ${email} from ${emailSettings.from_name} <${smtpUser}>...`);

    await sendEmailViaSMTP(
      email,
      clientSubject,
      clientHtml,
      smtpUser, // CRITICAL: Use SMTP_USER as sender (required by Hostinger)
      emailSettings.from_name
    );

    console.log("Confirmation email sent successfully");

    // Render admin notification email
    const adminSubject = renderTemplate(adminTemplate.subject, templateData);
    const adminHtml = renderTemplate(adminTemplate.html_content, templateData);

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
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
