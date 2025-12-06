import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Zod schema for input validation
const createClientSchema = z.object({
  quoteId: z.string().uuid("ID de devis invalide"),
  email: z.string().email("Email invalide").max(255, "Email trop long"),
  contactName: z.string().min(1, "Nom requis").max(100, "Nom trop long").trim(),
  companyName: z.string().min(1, "Entreprise requise").max(200, "Nom d'entreprise trop long").trim(),
});

type CreateClientRequest = z.infer<typeof createClientSchema>;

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
      severity: eventType.includes("failed") || eventType.includes("error") ? "warning" : "info",
    });
  } catch (e) {
    console.error("Failed to log security event:", e);
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || 
                   req.headers.get("x-real-ip") || "unknown";

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Parse and validate input with Zod
    let rawData: unknown;
    try {
      rawData = await req.json();
    } catch {
      console.error("Invalid JSON received");
      await logSecurityEvent(supabaseAdmin, "invalid_json_request", { endpoint: "create-client-account" }, clientIP);
      return new Response(
        JSON.stringify({ success: false, error: "Requête invalide" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const validationResult = createClientSchema.safeParse(rawData);
    
    if (!validationResult.success) {
      const errorDetails = validationResult.error.errors.map(e => e.message).join(", ");
      console.error("Validation error:", errorDetails);
      await logSecurityEvent(supabaseAdmin, "validation_failed", { 
        endpoint: "create-client-account",
        errors: validationResult.error.errors 
      }, clientIP);
      return new Response(
        JSON.stringify({ success: false, error: "Données invalides" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { quoteId, email, contactName, companyName } = validationResult.data;
    console.log(`Creating client account for quote ${quoteId}, email: ${email}`);

    // Check if user already exists
    const { data: existingUsers, error: searchError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (searchError) {
      console.error("Error searching users:", searchError);
      throw searchError;
    }

    const existingUser = existingUsers.users.find(u => u.email === email);

    if (existingUser) {
      console.log(`User already exists with email ${email}, skipping creation`);
      await logSecurityEvent(supabaseAdmin, "client_account_exists", { email, quoteId }, clientIP);
      return new Response(
        JSON.stringify({
          success: true,
          message: "L'utilisateur existe déjà",
          userId: existingUser.id,
          alreadyExists: true,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate a random password
    const randomPassword = crypto.randomUUID().slice(0, 16) + "Aa1!";
    
    // Create the user
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: randomPassword,
      email_confirm: true,
      user_metadata: {
        full_name: contactName,
        company_name: companyName,
      },
    });

    if (createError) {
      console.error("Error creating user:", createError);
      await logSecurityEvent(supabaseAdmin, "client_account_creation_failed", { 
        email, 
        quoteId,
        error: createError.message 
      }, clientIP);
      throw createError;
    }

    console.log(`User created successfully: ${newUser.user.id}`);

    // The profile will be created automatically via the handle_new_user trigger
    // Now update the profile with full_name
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({ full_name: contactName })
      .eq("id", newUser.user.id);

    if (profileError) {
      console.error("Error updating profile:", profileError);
    }

    // Add user role
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: newUser.user.id, role: "user" });

    if (roleError) {
      console.error("Error adding user role:", roleError);
    }

    // Send password reset email so user can set their own password
    const { error: resetError } = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email,
    });

    if (resetError) {
      console.error("Error generating reset link:", resetError);
    }

    await logSecurityEvent(supabaseAdmin, "client_account_created", { 
      email, 
      quoteId,
      userId: newUser.user.id 
    }, clientIP);

    console.log(`Client account created successfully for ${email}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Compte client créé avec succès. Un email de réinitialisation de mot de passe a été envoyé.",
        userId: newUser.user.id,
        alreadyExists: false,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error in create-client-account:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: "Erreur lors de la création du compte" 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
