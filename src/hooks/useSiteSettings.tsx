import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface SiteSettings {
  siteName: string;
  siteUrl: string;
  description: string;
  contactEmail: string;
  supportEmail: string;
  phone: string;
  address: string;
}

const defaultSettings: SiteSettings = {
  siteName: "HDS Agency",
  siteUrl: "https://hds.agency",
  description: "Agence digitale spécialisée dans le développement web",
  contactEmail: "contact@hds.agency",
  supportEmail: "support@hds.agency",
  phone: "+33 1 23 45 67 89",
  address: "123 Rue de l'Innovation, 75001 Paris",
};

export const useSiteSettings = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("setting_key", "site_info")
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
  });

  const settings: SiteSettings = (data?.setting_value ? data.setting_value : defaultSettings) as SiteSettings;

  return {
    settings,
    isLoading,
    error,
  };
};
