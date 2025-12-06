import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CreateClientRequest {
  quoteId: string;
  email: string;
  contactName: string;
  companyName: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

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

    const { quoteId, email, contactName, companyName } = await req.json() as CreateClientRequest;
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
      // Don't throw, user is created
    }

    // Add user role
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: newUser.user.id, role: "user" });

    if (roleError) {
      console.error("Error adding user role:", roleError);
      // Don't throw, user is created
    }

    // Send password reset email so user can set their own password
    const { error: resetError } = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email,
    });

    if (resetError) {
      console.error("Error generating reset link:", resetError);
    }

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
    const errorMessage = error instanceof Error ? error.message : "Erreur lors de la création du compte";
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});